<?php

return [
    /*
    |--------------------------------------------------------------------------
    | API rate limit
    |--------------------------------------------------------------------------
    |
    | Keep the limit configurable so deployments can tune it without changing
    | the route contract. The named limiter is registered in AppServiceProvider.
    |
    */
    'rate_limit_per_minute' => max(1, (int) env('API_RATE_LIMIT_PER_MINUTE', 60)),
    'played_rate_limit_per_minute' => max(1, (int) env('PLAYED_RATE_LIMIT_PER_MINUTE', 30)),
];
