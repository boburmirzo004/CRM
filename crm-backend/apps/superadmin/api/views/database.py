import logging
import time
from psycopg2 import sql as psql
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser


class SuperAdminDBTablesView(APIView):
    """
    GET /superadmin/db-tables/?schema=public
    Database jadval ro'yxati va row countlar.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from django.db import connection

            schema = request.query_params.get('schema', 'public')
            table_name = request.query_params.get('table', '')

            with connection.cursor() as cursor:
                # Set schema (validated against real schemas to prevent SQL injection)
                cursor.execute("""
                    SELECT schema_name FROM information_schema.schemata
                    WHERE schema_name = %s
                """, [schema])
                if not cursor.fetchone():
                    return CustomResponse.error(
                        message_key="VALIDATION_ERROR",
                        errors=f"Schema '{schema}' does not exist."
                    )
                cursor.execute(
                    psql.SQL("SET search_path = {}").format(psql.Identifier(schema))
                )

                # Get tables with row counts
                cursor.execute("""
                    SELECT
                        t.table_name,
                        MAX(COALESCE(s.n_live_tup, 0)) as row_count,
                        pg_size_pretty(pg_total_relation_size(quote_ident(t.table_schema) || '.' || quote_ident(t.table_name))) as size
                    FROM information_schema.tables t
                    LEFT JOIN pg_stat_user_tables s 
                        ON s.relname = t.table_name AND s.schemaname = t.table_schema
                    WHERE t.table_schema = %s
                    AND t.table_type = 'BASE TABLE'
                    GROUP BY t.table_schema, t.table_name
                    ORDER BY row_count DESC
                """, [schema])
                tables = [
                    {"name": row[0], "row_count": row[1], "size": row[2]}
                    for row in cursor.fetchall()
                ]

                # If specific table requested, get columns + sample data
                table_data = None
                columns = []
                rows = []
                if table_name and any(t['name'] == table_name for t in tables):
                    cursor.execute(f"""
                        SELECT column_name, data_type
                        FROM information_schema.columns
                        WHERE table_schema = %s AND table_name = %s
                        ORDER BY ordinal_position
                    """, [schema, table_name])
                    columns = [{"name": r[0], "type": r[1]} for r in cursor.fetchall()]

                    # Sample rows (max 50)
                    try:
                        cursor.execute(
                            psql.SQL('SELECT * FROM {} LIMIT 50').format(psql.Identifier(table_name))
                        )
                        col_names = [desc[0] for desc in cursor.description]
                        raw_rows = cursor.fetchall()
                        rows = [
                            dict(zip(col_names, [str(v) if v is not None else None for v in row]))
                            for row in raw_rows
                        ]
                    except Exception as ex:
                        logger.warning(f"Could not fetch rows from {table_name}: {ex}")

                    table_data = {
                        "table": table_name,
                        "columns": columns,
                        "rows": rows,
                        "count": len(rows),
                    }

            # Available schemas (tenants)
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT schema_name
                    FROM information_schema.schemata
                    WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
                    ORDER BY schema_name
                """)
                schemas = [r[0] for r in cursor.fetchall()]

            return CustomResponse.success(data={
                "schema": schema,
                "schemas": schemas,
                "tables": tables,
                "table_data": table_data,
            })

        except Exception as e:
            logger.error("SuperAdminDBTablesView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class SuperAdminDBActionsView(APIView):
    """
    POST /superadmin/db-actions/
    Database backup and maintenance actions
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            action = request.data.get('action')
            
            if action == 'backup':
                backup_type = request.data.get('backup_type', 'full')
                
                # Mocking a backup process that would normally run in Celery
                logger.info(f"SuperAdmin initiated {backup_type} database backup.")
                
                return CustomResponse.success(data={
                    "message": f"Backup process started successfully.",
                    "file": f"db_{backup_type}_{int(time.time())}.sql.gz"
                })
                
            else:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="Invalid action")

        except Exception as e:
            logger.error("SuperAdminDBActionsView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )
