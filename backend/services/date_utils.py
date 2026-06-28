import datetime

class DateUtils:
    @staticmethod
    def parse_iso_date(date_str):
        if not date_str:
            return None
        try:
            if "T" in date_str:
                return datetime.datetime.fromisoformat(date_str.replace("Z", "+00:00")).date()
            return datetime.date.fromisoformat(date_str)
        except ValueError:
            return None

    @staticmethod
    def calculate_nights(check_in, check_out):
        d1 = DateUtils.parse_iso_date(check_in)
        d2 = DateUtils.parse_iso_date(check_out)
        if not d1 or not d2 or d2 <= d1:
            return 1
        return (d2 - d1).days
