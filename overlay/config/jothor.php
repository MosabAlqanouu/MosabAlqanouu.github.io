<?php

return [
    // إيميلات المسموح لها تدخل لوحة التحكم، مفصولة بفاصلة
    'admins' => env('ADMIN_EMAILS', 'jthorata2025@gmail.com'),
    // مصدر استيراد البيانات القديمة من Firebase
    'firebase_project' => env('FIREBASE_PROJECT', 'jothor-alataa'),
    'firebase_key' => env('FIREBASE_KEY', 'AIzaSyA1nihSmUDLJZfvOD3UWHiMBpFKclgj5Ns'),
];
