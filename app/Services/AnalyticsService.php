<?php

namespace App\Services;

use App\Models\AnalyticsEvent;
use Illuminate\Support\Facades\Request;

class AnalyticsService
{
    public static function log($eventType, $metadata = [], $userId = null)
    {
        return AnalyticsEvent::create([
            'user_id' => $userId ?? auth()->id(),
            'event_type' => $eventType,
            'metadata' => $metadata,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent(),
        ]);
    }
}
