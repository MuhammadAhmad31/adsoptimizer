# AdsOptimizer - AI-Powered Ad Campaign Analyzer

AdsOptimizer is a Laravel-based application designed to analyze ad campaign performance across multiple platforms (Facebook, Google, TikTok) using local/remote AI models via Ollama.

##  System Architecture (Asynchronous)

To handle the heavy computation of AI models on limited hardware (like Oracle Cloud), this application uses a **Background Worker Architecture**:

1.  **Web Server**: Handles user input and instantly queues analysis requests.
2.  **Redis**: Acts as the message broker (queue manager).
3.  **Worker Container**: A dedicated process that runs the AI inference in the background without blocking the web UI.
4.  **Polling UI**: The React frontend automatically polls the server and updates the UI instantly when the worker finishes.

---

##  Getting Started with Docker

### Prerequisites
- Docker and Docker Compose.
- An Ollama server (Remote Oracle Cloud Provider).

### Installation Steps

1. **Clone & Enter:**
   ```bash
   git clone <repository-url>
   cd adsOptimizer
   ```

2. **Verify Environment (.env):**
   The application uses Redis for queues. Ensure these values are set:
   ```env
    QUEUE_CONNECTION=redis
    REDIS_HOST=redis

    AI_DEFAULT_PROVIDER=ollama
    OLLAMA_URL=http://168.110.206.69:11434
    AI_OLLAMA_TEXT_MODEL=llama3.1:8b
    AI_OLLAMA_TEXT_MODEL_CHEAPEST=llama3.1:8b
    AI_OLLAMA_TEXT_MODEL_SMARTEST=llama3.1:70b
    AI_OLLAMA_EMBEDDINGS_MODEL=nomic-embed-text
    AI_OLLAMA_EMBEDDINGS_DIMENSIONS=768
    AI_OLLAMA_TIMEOUT=240
    AI_OLLAMA_MAX_TOKENS=320
   ```

3. **Build and Run:**
   ```bash
   docker-compose up -d --build
   ```

---

##  Database & Seeding

Use these commands to manage your database inside the Docker container:

### 1. Fresh Install (Wipe and Seed)
Use this if you want to clear everything and start with sample data:
```bash
docker-compose exec app php artisan migrate:fresh --seed
```

### 2. Run Only Seeders
Use this to add sample data to an existing database:
```bash
docker-compose exec app php artisan db:seed
```

### 3. Run a Specific Seeder
```bash
docker-compose exec app php artisan db:seed --class=UserSeeder
```

---

##  Monitoring the AI Worker

Since the AI analysis happens in the background, you can monitor the progress using these commands:

### 1. View Live Worker Logs
See exactly what the AI is doing and any errors from Ollama:
```bash
docker-compose logs -f worker
```

### 2. Monitor Queue Stats
Check how many jobs are waiting or processing:
```bash
docker-compose exec app php artisan queue:monitor default
```

### 3. Check Failed Jobs
If an analysis doesn't complete, check the failure list:
```bash
docker-compose exec app php artisan queue:failed
```

---

##  Why is AI Analysis Slow? (Technical Note)

The AI backend (Ollama) is deployed on an **Oracle Cloud Free Tier** instance. 

- **Hardware**: 1 CPU Core / No GPU.
- **Inference**: LLMs (like Llama 3.1) require massive parallel math. Without a GPU, the CPU must calculate every "token" (word) sequentially.
- **Wait Time**: Expect **2-5 minutes** per analysis.

**Our Resilience Strategy:**
- **Max Execution**: PHP is configured to wait up to **10 minutes**.
- **Worker Timeouts**: The background worker has an extended timeout to prevent job killing.
- **Frontend Toast**: A toast notification and pop-up will appear the moment the worker finishes, even if you are on another tab.

---
