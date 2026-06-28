from backend.config import Config

class GSTService:
    @staticmethod
    def calculate_gst(amount, rate=None):
        if rate is None:
            rate = Config.GST_DEFAULT_RATE
        gst_amount = round(float(amount) * rate, 2)
        total = round(float(amount) + gst_amount, 2)
        # Assuming 18% GST split into CGST 9% and SGST 9%
        cgst = round(gst_amount / 2, 2)
        sgst = round(gst_amount / 2, 2)
        return {
            "base_amount": float(amount),
            "gst_rate": rate,
            "gst_amount": gst_amount,
            "cgst": cgst,
            "sgst": sgst,
            "total_amount": total
        }
