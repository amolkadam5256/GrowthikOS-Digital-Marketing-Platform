from datetime import datetime, timezone

def get_utc_now() -> datetime:
    """Return current datetime in UTC timezone."""
    return datetime.now(timezone.utc)


def is_past(moment: datetime | None) -> bool:
    """True if ``moment`` is set and already over. Naive values are read as UTC."""
    if moment is None:
        return False
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=timezone.utc)
    return moment < datetime.now(timezone.utc)
