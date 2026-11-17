# Image Feature Analysis
Built from scratch with NumPy, compared live against OpenCV.

Image Feature Analysis is an interactive React + FastAPI website based on the `notebooks/Harris_and_lambda.ipynb` Harris vs. Shi-Tomasi comparison. Upload an image once, adjust parameters live, and compare four corner detectors with red canvas overlays and timing data.

## Structure

```text
backend/
  app/
    main.py             FastAPI app and routes
    detectors.py        notebook detector logic
    schemas.py          validated API models
    image_store.py      persistent images and LRU caches
  storage/images/       runtime PNG and metadata storage (git-ignored)
frontend/
  src/                  React components, hooks, API client, CSS, strings
notebooks/              source-of-truth notebook
```

## Prerequisites

- Python 3.10+
- Node 18+

## Run locally

Backend (from the project root):

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend (new terminal):

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

Vite proxies `/api` to `http://localhost:8000`; FastAPI also allows the Vite development origins through CORS. API documentation is available at http://localhost:8000/docs.

## API

- `GET /api/health`
- `POST /api/upload` — process and persist a multipart image upload
- `GET /api/images` — list the 20 most recent images with thumbnails
- `GET /api/images/{image_id}` — restore an image and its processed PNG
- `DELETE /api/images/{image_id}`
- `POST /api/detect` — run the four methods with `{image_id, block_size, sobel_size, k, threshold, nms_size, max_corners}`

## Storage, persistence, and caching

Uploads are decoded with OpenCV, converted to grayscale, reduced so the longest side is at most 600 px, and written as `backend/storage/images/<image_id>.png` with a metadata JSON file. Uploads are deduplicated by SHA-256. Atomic writes and a process lock protect concurrent uploads. Startup and post-upload cleanup remove images older than seven days and keep at most 20 recent images.

The frontend stores the selected image ID and parameters in localStorage. On refresh it restores the image and starts detection automatically. If the stored image is missing it asks for a new upload; if the backend is offline it preserves the saved ID and shows Retry. Deleting `backend/storage` clears server-side images.

The backend keeps bounded LRU caches for decoded images and structure tensors. The tensor cache is keyed by image ID, block size, and Sobel size, so changing only `k`, threshold, NMS size, or max corners does not repeat convolution. Reported scratch timings include the original tensor computation time even when the tensor is reused.

## Troubleshooting

- Port 8000 or 5173 in use: stop the process using it, or change the Uvicorn/Vite port and update the proxy/CORS origin.
- CORS error: confirm the backend is running on port 8000 and the frontend is opened from port 5173.
- Large images: processing is intentionally limited to 10 MB and downscaled to 600 px; scratch NumPy code is slower by design.
- Missing image after clearing storage: upload it again; the frontend will clear the stale localStorage selection.
- The scratch implementations intentionally use only NumPy and `math` for convolution, gradients, Gaussian weighting, NMS, and the Shi-Tomasi square root. OpenCV is used only for image decoding/conversion/resizing and the two built-in comparison methods.
