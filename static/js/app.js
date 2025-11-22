// DOM Elements
const routeTypeSelect = document.getElementById('routeType');
const circularInputs = document.getElementById('circularInputs');
const outAndBackInputs = document.getElementById('outAndBackInputs');
const routeForm = document.getElementById('routeForm');
const loadingIndicator = document.getElementById('loadingIndicator');
const resultContainer = document.getElementById('resultContainer');
const errorContainer = document.getElementById('errorContainer');
const routeDetails = document.getElementById('routeDetails');

// Initialize autocomplete for all location inputs
const autocompleteInstances = [];

// Event Listeners
if (routeTypeSelect) {
    routeTypeSelect.addEventListener('change', handleRouteTypeChange);
}

if (routeForm) {
    routeForm.addEventListener('submit', handleFormSubmit);
    routeForm.addEventListener('reset', handleFormReset);
}

// Initialize autocomplete inputs
document.addEventListener('DOMContentLoaded', () => {
    // Circular route autocomplete
    autocompleteInstances.push(new Autocomplete(
        'startLocation',
        'startLocationDropdown',
        'startLat',
        'startLon'
    ));

    // Out & Back route autocomplete
    autocompleteInstances.push(new Autocomplete(
        'startLocationOAB',
        'startLocationOABDropdown',
        'startLatOAB',
        'startLonOAB'
    ));

    autocompleteInstances.push(new Autocomplete(
        'endLocation',
        'endLocationDropdown',
        'endLat',
        'endLon'
    ));
});

/**
 * Handle route type selection change
 * Show/hide location inputs based on selection
 */
function handleRouteTypeChange(e) {
    const routeType = e.target.value;

    // Hide both input groups first
    circularInputs.style.display = 'none';
    outAndBackInputs.style.display = 'none';

    // Clear all location inputs and coordinates
    document.getElementById('startLocation').value = '';
    document.getElementById('startLocationOAB').value = '';
    document.getElementById('endLocation').value = '';
    document.getElementById('startLat').value = '';
    document.getElementById('startLon').value = '';
    document.getElementById('startLatOAB').value = '';
    document.getElementById('startLonOAB').value = '';
    document.getElementById('endLat').value = '';
    document.getElementById('endLon').value = '';

    // Remove required attributes
    document.getElementById('startLocation').removeAttribute('required');
    document.getElementById('startLocationOAB').removeAttribute('required');
    document.getElementById('endLocation').removeAttribute('required');

    // Show appropriate inputs based on selection
    if (routeType === 'circular') {
        circularInputs.style.display = 'block';
        document.getElementById('startLocation').setAttribute('required', 'required');
    } else if (routeType === 'out_and_back') {
        outAndBackInputs.style.display = 'block';
        document.getElementById('startLocationOAB').setAttribute('required', 'required');
        document.getElementById('endLocation').setAttribute('required', 'required');
    }
}

/**
 * Handle form submission
 */
async function handleFormSubmit(e) {
    e.preventDefault();

    // Hide previous results/errors
    resultContainer.style.display = 'none';
    errorContainer.style.display = 'none';

    // Show loading indicator
    loadingIndicator.style.display = 'block';

    // Gather form data
    const formData = new FormData(routeForm);

    try {
        // Submit to API
        const response = await fetch('/plan-route', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        // Hide loading indicator
        loadingIndicator.style.display = 'none';

        if (data.success) {
            displayResults(data);
        } else {
            displayError(data.error || 'An error occurred while planning your route.');
        }
    } catch (error) {
        loadingIndicator.style.display = 'none';
        displayError('Failed to connect to the server. Please try again.');
        console.error('Error:', error);
    }
}

/**
 * Handle form reset
 */
function handleFormReset() {
    circularInputs.style.display = 'none';
    outAndBackInputs.style.display = 'none';
    resultContainer.style.display = 'none';
    errorContainer.style.display = 'none';

    // Clear all coordinate fields
    document.getElementById('startLat').value = '';
    document.getElementById('startLon').value = '';
    document.getElementById('startLatOAB').value = '';
    document.getElementById('startLonOAB').value = '';
    document.getElementById('endLat').value = '';
    document.getElementById('endLon').value = '';

    // Hide all autocomplete dropdowns
    autocompleteInstances.forEach(instance => {
        if (instance.dropdown) {
            instance.hideDropdown();
        }
    });
}

/**
 * Display route results
 */
function displayResults(data) {
    const route = data.route;

    // Build route details HTML
    let detailsHTML = `
        <div class="summary-item">
            <h4>Route Type</h4>
            <p>${data.route_type === 'circular' ? 'Circular Loop' : 'Out & Back'}</p>
        </div>
        <div class="summary-item">
            <h4>Total Distance</h4>
            <p>${data.distance} km</p>
        </div>
        <div class="summary-item">
            <h4>Estimated Time</h4>
            <p>${Math.round(route.estimated_time)} min</p>
        </div>
        <div class="summary-item">
            <h4>Elevation Gain</h4>
            <p>${route.elevation_gain}m</p>
        </div>
    `;

    if (data.start_location) {
        detailsHTML += `
            <div class="summary-item">
                <h4>Start Location</h4>
                <p>${data.start_location}</p>
            </div>
        `;
    }

    if (data.end_location) {
        detailsHTML += `
            <div class="summary-item">
                <h4>End Location</h4>
                <p>${data.end_location}</p>
            </div>
        `;
    }

    routeDetails.innerHTML = `
        <div id="summaryDetails">
            ${detailsHTML}
        </div>
        <div style="margin-top: 20px;">
            <h3>Waypoints (${route.waypoints.length})</h3>
            <div id="waypointsList" style="margin-top: 15px;">
                ${route.waypoints.map((wp, index) => `
                    <div class="waypoint-item">
                        <span class="name">${index + 1}. ${wp.name}</span>
                        <span class="coords">${wp.lat.toFixed(6)}, ${wp.lon.toFixed(6)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    // Show results
    resultContainer.style.display = 'block';

    // Scroll to results
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Display error message
 */
function displayError(message) {
    errorContainer.textContent = message;
    errorContainer.style.display = 'block';
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Format duration in minutes to human-readable format
 */
function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);

    if (hours > 0) {
        return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
}

/**
 * Debounce function to limit API calls
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Autocomplete class for location inputs
 */
class Autocomplete {
    constructor(inputId, dropdownId, latInputId, lonInputId) {
        this.input = document.getElementById(inputId);
        this.dropdown = document.getElementById(dropdownId);
        this.latInput = document.getElementById(latInputId);
        this.lonInput = document.getElementById(lonInputId);

        this.selectedIndex = -1;
        this.results = [];
        this.abortController = null;

        if (!this.input || !this.dropdown) {
            return;
        }

        this.init();
    }

    init() {
        // Debounced search function (500ms delay to respect rate limits)
        this.debouncedSearch = debounce((query) => this.search(query), 500);

        // Input event listener
        this.input.addEventListener('input', (e) => {
            const query = e.target.value.trim();

            if (query.length < 3) {
                this.hideDropdown();
                this.clearCoordinates();
                return;
            }

            this.debouncedSearch(query);
        });

        // Keyboard navigation
        this.input.addEventListener('keydown', (e) => {
            if (!this.dropdown.classList.contains('active')) {
                return;
            }

            switch(e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.selectNext();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.selectPrevious();
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (this.selectedIndex >= 0 && this.results[this.selectedIndex]) {
                        this.selectResult(this.results[this.selectedIndex]);
                    }
                    break;
                case 'Escape':
                    this.hideDropdown();
                    break;
            }
        });

        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!this.input.contains(e.target) && !this.dropdown.contains(e.target)) {
                this.hideDropdown();
            }
        });

        // Clear coordinates when user manually changes input
        this.input.addEventListener('focus', () => {
            if (this.latInput.value && this.lonInput.value) {
                // User is editing a previously selected location
                this.clearCoordinates();
            }
        });
    }

    async search(query) {
        // Cancel previous request if exists
        if (this.abortController) {
            this.abortController.abort();
        }

        this.abortController = new AbortController();

        // Show loading state
        this.showLoading();

        try {
            const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, {
                signal: this.abortController.signal
            });

            if (!response.ok) {
                throw new Error('Geocoding request failed');
            }

            const data = await response.json();
            this.results = data.results || [];

            if (this.results.length > 0) {
                this.displayResults(this.results);
            } else {
                this.showNoResults();
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                // Request was cancelled, ignore
                return;
            }
            console.error('Geocoding error:', error);
            this.hideDropdown();
        }
    }

    showLoading() {
        this.dropdown.innerHTML = '<div class="autocomplete-loading">Searching...</div>';
        this.dropdown.classList.add('active');
    }

    showNoResults() {
        this.dropdown.innerHTML = '<div class="autocomplete-no-results">No locations found</div>';
        this.dropdown.classList.add('active');
    }

    displayResults(results) {
        this.dropdown.innerHTML = '';
        this.selectedIndex = -1;

        results.forEach((result, index) => {
            const item = document.createElement('div');
            item.className = 'autocomplete-item';
            item.innerHTML = `
                <div class="autocomplete-item-main">${this.escapeHtml(result.display_name)}</div>
            `;

            item.addEventListener('click', () => {
                this.selectResult(result);
            });

            item.addEventListener('mouseenter', () => {
                this.highlightItem(index);
            });

            this.dropdown.appendChild(item);
        });

        this.dropdown.classList.add('active');
    }

    selectResult(result) {
        this.input.value = result.display_name;
        this.latInput.value = result.lat;
        this.lonInput.value = result.lon;
        this.hideDropdown();
    }

    clearCoordinates() {
        this.latInput.value = '';
        this.lonInput.value = '';
    }

    hideDropdown() {
        this.dropdown.classList.remove('active');
        this.dropdown.innerHTML = '';
        this.selectedIndex = -1;
    }

    selectNext() {
        const items = this.dropdown.querySelectorAll('.autocomplete-item');
        if (items.length === 0) return;

        this.selectedIndex = (this.selectedIndex + 1) % items.length;
        this.highlightItem(this.selectedIndex);
    }

    selectPrevious() {
        const items = this.dropdown.querySelectorAll('.autocomplete-item');
        if (items.length === 0) return;

        this.selectedIndex = this.selectedIndex <= 0 ? items.length - 1 : this.selectedIndex - 1;
        this.highlightItem(this.selectedIndex);
    }

    highlightItem(index) {
        const items = this.dropdown.querySelectorAll('.autocomplete-item');
        items.forEach((item, i) => {
            if (i === index) {
                item.classList.add('selected');
                item.scrollIntoView({ block: 'nearest' });
            } else {
                item.classList.remove('selected');
            }
        });
        this.selectedIndex = index;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
