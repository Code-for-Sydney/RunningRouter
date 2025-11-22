# Running Router

A web application for planning running routes with support for circular loops and out-and-back routes.

## Features

- **Route Types:**
  - Circular (Loop): Start and end at the same location
  - Out & Back: Run to a destination and return

- **Customizable Distance:** Specify route distance in kilometers

- **Smart Location Search:**
  - Real-time address autocomplete powered by OpenStreetMap Nominatim API
  - Type at least 3 characters to see suggestions
  - Keyboard navigation (Arrow keys, Enter, Escape)
  - Automatic coordinate extraction for route planning

- **Location-Based Planning:**
  - Circular routes require one location (start/end point)
  - Out & Back routes require two locations (start and turnaround)

- **Route Details:**
  - Waypoint generation
  - Estimated running time
  - Elevation gain (dummy data)
  - Interactive results display

## Installation

### Using pip:
```bash
pip install -r requirements.txt
```

### Using uv (recommended):
```bash
# Create virtual environment
uv venv

# Activate virtual environment
source .venv/bin/activate

# Install dependencies
uv pip install -r requirements.txt
```

## Running the Application

### Using Python directly:
```bash
python main.py
```

### Using uvicorn with auto-reload:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Using uv (no activation needed):
```bash
uv run python main.py
```

The application will be available at: `http://localhost:8000`

## Project Structure

```
RunningRouter/
├── main.py                 # FastAPI application and API endpoints
├── requirements.txt        # Python dependencies
├── templates/
│   ├── index.html         # Main form page
│   └── results.html       # Results display (optional)
└── static/
    ├── css/
    │   └── style.css      # Application styling
    └── js/
        └── app.js         # Form interactions and AJAX
```

## API Endpoints

- `GET /`: Main form page
- `GET /api/geocode`: Location search endpoint (proxy to Nominatim)
  - Query Parameters:
    - `q`: Search query (minimum 3 characters)
  - Returns: JSON array of location results with coordinates
- `POST /plan-route`: Generate route plan
  - Parameters:
    - `route_type`: "circular" or "out_and_back"
    - `distance`: Distance in km (float)
    - `start_location`: Starting location name (required)
    - `start_lat`, `start_lon`: Starting coordinates (optional)
    - `end_location`: End location name (required for out_and_back)
    - `end_lat`, `end_lon`: End coordinates (optional)

## Current Implementation

**Completed:**
- ✅ OpenStreetMap Nominatim API integration for location search
- ✅ Real-time address autocomplete with debouncing
- ✅ Coordinate extraction and storage
- ✅ Responsive UI with keyboard navigation

**In Progress (Dummy Data):**
- Route generation uses placeholder waypoints
- Elevation data is randomized

**Planned Integrations:**
- Open source routing engine (OSRM, Valhalla, or GraphHopper)
- Interactive map visualization with route overlay
- Real elevation data from terrain APIs
- GPX export functionality

## Future Enhancements

- Real-time map preview with route overlay
- Multiple route suggestions
- Terrain preferences (paved, trail, mixed)
- Avoid/prefer certain areas
- Share routes with others
- Save favorite routes
- Integration with fitness trackers
