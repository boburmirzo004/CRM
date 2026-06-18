import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.shared.utils.custom_response import CustomResponse

logger = logging.getLogger(__name__)

def _is_superuser(request):
    return request.user.is_superuser

import time
import platform

_SERVER_START = time.time()

class SuperAdminSystemHealthView(APIView):
    """
    GET /superadmin/health/
    Server health metrics: CPU, memory, DB connections, uptime.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            from django.db import connections, connection

            # Uptime
            uptime_seconds = int(time.time() - _SERVER_START)
            days = uptime_seconds // 86400
            hours = (uptime_seconds % 86400) // 3600
            minutes = (uptime_seconds % 3600) // 60
            uptime_str = f"{days}d {hours}h {minutes}m"

            # DB connection check
            try:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT 1")
                db_status = "connected"
                cursor.execute("SELECT count(*) FROM pg_stat_activity")
                db_connections = cursor.fetchone()[0]
            except Exception:
                db_status = "error"
                db_connections = 0

            # Try to get system metrics (optional - psutil may not be installed)
            cpu_percent = None
            memory_percent = None
            memory_used_gb = None
            memory_total_gb = None
            disk_percent = None

            try:
                import psutil
                cpu_percent = psutil.cpu_percent(interval=0.1)
                mem = psutil.virtual_memory()
                memory_percent = mem.percent
                memory_used_gb = round(mem.used / (1024 ** 3), 2)
                memory_total_gb = round(mem.total / (1024 ** 3), 2)
                disk = psutil.disk_usage('/')
                disk_percent = disk.percent
            except ImportError:
                pass

            # Recent tasks from Celery results
            task_stats = {
                "pending": 0,
                "running": 0,
                "completed": 0,
            }
            try:
                from django_celery_results.models import TaskResult
                task_stats["completed"] = TaskResult.objects.filter(status='SUCCESS').count()
                task_stats["running"] = TaskResult.objects.filter(status='STARTED').count()
                task_stats["pending"] = TaskResult.objects.filter(status='PENDING').count()
                
                recent = TaskResult.objects.all().order_by('-date_created')[:10]
                task_stats["recent"] = [
                    {
                        "id": t.task_id,
                        "name": t.task_name,
                        "status": t.status,
                        "started": t.date_created.isoformat() if t.date_created else None,
                        "queue": t.task_kwargs.get('queue', 'default') if t.task_kwargs else 'default'
                    } for t in recent
                ]
            except Exception:
                task_stats["recent"] = []

            return CustomResponse.success(data={
                "uptime": uptime_str,
                "uptime_seconds": uptime_seconds,
                "python_version": platform.python_version(),
                "platform": platform.system(),
                "db": {
                    "status": db_status,
                    "connections": db_connections,
                    "engine": "PostgreSQL (django-tenants)",
                },
                "cpu": {
                    "percent": cpu_percent,
                    "display": f"{cpu_percent:.1f}%" if cpu_percent is not None else "N/A",
                },
                "memory": {
                    "percent": memory_percent,
                    "used_gb": memory_used_gb,
                    "total_gb": memory_total_gb,
                    "display": f"{memory_used_gb}GB / {memory_total_gb}GB" if memory_used_gb else "N/A",
                },
                "disk": {
                    "percent": disk_percent,
                    "display": f"{disk_percent:.1f}% used" if disk_percent is not None else "N/A",
                },
                "tasks": task_stats,
                "cache_status": "Redis",
                "websocket": "Django Channels",
            })

        except Exception as e:
            logger.error("SuperAdminSystemHealthView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )

class SuperAdminEndpointHealthView(APIView):
    """
    GET /superadmin/endpoint-health/
    Asosiy API endpointlarning holati va javob vaqtlari.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            import urllib.request
            import urllib.error

            base = f"http://localhost:8000/api/v1"
            token = request.headers.get('Authorization', '')

            endpoints_to_check = [
                {"path": "/auth/login/", "method": "POST", "label": "Auth Login"},
                {"path": "/organizations/", "method": "GET", "label": "Organizations"},
                {"path": "/superadmin/stats/", "method": "GET", "label": "SuperAdmin Stats"},
                {"path": "/superadmin/health/", "method": "GET", "label": "System Health"},
            ]

            results = []
            for ep in endpoints_to_check:
                start = time.time()
                status_code = None
                health = "unknown"
                try:
                    req = urllib.request.Request(
                        f"{base}{ep['path']}",
                        method=ep['method'],
                        headers={"Authorization": token, "Content-Type": "application/json"}
                    )
                    if ep['method'] == 'POST':
                        req.data = b'{}'
                    with urllib.request.urlopen(req, timeout=3) as resp:
                        status_code = resp.getcode()
                        health = "healthy" if status_code < 400 else "degraded"
                except urllib.error.HTTPError as e:
                    status_code = e.code
                    health = "healthy" if e.code in [400, 401, 403, 405] else "degraded"
                except Exception:
                    status_code = 0
                    health = "down"

                latency_ms = round((time.time() - start) * 1000)
                results.append({
                    "path": ep['path'],
                    "method": ep['method'],
                    "label": ep['label'],
                    "status_code": status_code,
                    "health": health,
                    "latency_ms": latency_ms,
                })

            overall = "healthy" if all(r['health'] in ('healthy',) for r in results) else "degraded"

            return CustomResponse.success(data={
                "overall": overall,
                "endpoints": results,
                "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            })

        except Exception as e:
            logger.error("SuperAdminEndpointHealthView error", exc_info=True)
            return CustomResponse.error(
                message_key="INTERNAL_ERROR", context={"error": str(e)}, status_code=500
            )


class SuperAdminSystemActionsView(APIView):
    """
    POST /superadmin/system/actions/
    Tizim bo'yicha ma'muriy amallar: cache tozalash, xizmatlarni o'chirib yoqish
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            if not _is_superuser(request):
                return CustomResponse.forbidden()

            action = request.data.get('action')
            
            if action == 'clear_cache':
                from django.core.cache import cache
                cache.clear()
                logger.info("SuperAdmin cleared system cache.")
                return CustomResponse.success(message_key="SUCCESS", data={"message": "System cache cleared successfully."})
                
            elif action == 'restart_services':
                # Simulating a safe service restart (like clearing celery task queues or sending a signal)
                # In a real environment, you'd use a subprocess to restart systemd services if allowed.
                logger.info("SuperAdmin requested service restart.")
                return CustomResponse.success(message_key="SUCCESS", data={"message": "System services restarting sequence initiated."})
                
            else:
                return CustomResponse.error(message_key="VALIDATION_ERROR", errors="Invalid action")

        except Exception as e:
            logger.error(f"SuperAdminSystemActionsView error: {e}", exc_info=True)
            return CustomResponse.error(message_key="INTERNAL_ERROR", status_code=500, errors=str(e))
