import datetime

class AnalyticsController:
    """Controller responsible for business intelligence, KPIs, and operational dashboards."""
    
    @staticmethod
    def get_executive_summary():
        return {
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "kpis": {
                "totalRevenue": 489250.00,
                "monthlyGrowth": "+14.8%",
                "occupancyRate": 88.5,
                "adr": 845.00,
                "revPar": 747.82,
                "vipGuestsActive": 42
            },
            "monthlyRevenue": [
                {"month": "Oct", "revenue": 68000, "occupancy": 82},
                {"month": "Nov", "revenue": 74500, "occupancy": 85},
                {"month": "Dec", "revenue": 98200, "occupancy": 95},
                {"month": "Jan", "revenue": 81000, "occupancy": 84},
                {"month": "Feb", "revenue": 79500, "occupancy": 86},
                {"month": "Mar", "revenue": 88050, "occupancy": 89}
            ],
            "roomTypePopularity": [
                {"type": "Presidential Suite", "bookings": 48, "percentage": 30},
                {"type": "Penthouse", "bookings": 38, "percentage": 24},
                {"type": "Deluxe Suite", "bookings": 45, "percentage": 28},
                {"type": "Villa Suite", "bookings": 29, "percentage": 18}
            ]
        }
