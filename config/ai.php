<?php

return [
    'default' => env('AI_DEFAULT_PROVIDER', 'ollama'),
    'default_for_images' => env('AI_DEFAULT_FOR_IMAGES', 'gemini'),
    'default_for_audio' => env('AI_DEFAULT_FOR_AUDIO', 'ollama'),
    'default_for_transcription' => env('AI_DEFAULT_FOR_TRANSCRIPTION', 'ollama'),
    'default_for_embeddings' => env('AI_DEFAULT_FOR_EMBEDDINGS', 'ollama'),
    'default_for_reranking' => env('AI_DEFAULT_FOR_RERANKING', 'cohere'),

    'caching' => [
        'embeddings' => [
            'cache' => env('AI_EMBEDDINGS_CACHE', false),
            'store' => env('AI_EMBEDDINGS_CACHE_STORE', env('CACHE_STORE', 'database')),
        ],
    ],

    'providers' => [
        'ollama' => [
            'driver' => 'ollama',
            'key' => env('OLLAMA_API_KEY', ''),
            'url' => env('OLLAMA_URL', 'http://168.110.206.69:11434'),
            'timeout' => env('AI_OLLAMA_TIMEOUT', 240),
            'max_tokens' => env('AI_OLLAMA_MAX_TOKENS', 320),
            'models' => [
                'text' => [
                    'default' => env('AI_OLLAMA_TEXT_MODEL', 'llama3.1:8b'),
                    'cheapest' => env('AI_OLLAMA_TEXT_MODEL_CHEAPEST', 'llama3.1:8b'),
                    'smartest' => env('AI_OLLAMA_TEXT_MODEL_SMARTEST', 'llama3.1:70b'),
                ],
                'embeddings' => [
                    'default' => env('AI_OLLAMA_EMBEDDINGS_MODEL', 'nomic-embed-text'),
                    'dimensions' => env('AI_OLLAMA_EMBEDDINGS_DIMENSIONS', 768),
                ],
            ],
        ],
    ],
];
