from rest_framework.throttling import ScopedRateThrottle


class AIThrottle(ScopedRateThrottle):
    THROTTLE_RATES = {'ai': '30/hour'}


class SearchThrottle(ScopedRateThrottle):
    THROTTLE_RATES = {'search': '120/minute'}
