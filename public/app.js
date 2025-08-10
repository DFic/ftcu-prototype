// Stored Tracks toggle state key for localStorage
const STORED_TRACKS_KEY = 'showStoredTracks';

let showStoredTracks = localStorage.getItem(STORED_TRACKS_KEY) === 'true';

// HTML Elements
const toggleBtn = document.getElementById('toggleStoredTracks');
const refreshBtn = document.getElementById('refresh');
const positionsPre = document.getElementById('positions');

// Cesium variables
let viewer;
let positionEntities = {};
let storedTrackEntities = [];

// Initialize Cesium Viewer
function initCesium() {
  Cesium.Ion.defaultAccessToken = ''; // You can add your Ion token if needed

  viewer = new Cesium.Viewer('map', {
    timeline: false,
    animation: false,
    infoBox: false,
    selectionIndicator: false,
    baseLayerPicker: true,
    sceneModePicker: false,
  });

  viewer.scene.globe.enableLighting = true;
}

// Update toggle button UI
function updateToggleUI() {
  if (showStoredTracks) {
    toggleBtn.classList.add('active');
    toggleBtn.textContent = 'Hide Stored Tracks';
    showStoredTracksOnMap();
  } else {
    toggleBtn.classList.remove('active');
    toggleBtn.textContent = 'Show Stored Tracks';
    hideStoredTracksOnMap();
  }
}

// Fetch latest positions and display as points
async function fetchPositions() {
  try {
    const response = await fetch('/api/positions');
    const data = await response.json();

    // Show JSON text
    positionsPre.textContent = JSON.stringify(data, null, 2);

    // Update or create entities for each tracker
    data.forEach(pos => {
      const id = pos.trackerId;
      const position = Cesium.Cartesian3.fromDegrees(pos.lon, pos.lat);

      if (positionEntities[id]) {
        // Update position
        positionEntities[id].position = position;
      } else {
        // Create new entity
        positionEntities[id] = viewer.entities.add({
          id,
          position,
          point: {
            pixelSize: 10,
            color: Cesium.Color.BLUE,
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
          },
          label: {
            text: id,
            font: '14px sans-serif',
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 2,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -12),
          }
        });
      }
    });

  } catch (e) {
    positionsPre.textContent = 'Error fetching positions';
    console.error(e);
  }
}

// Example function to fetch stored tracks
// Here, we simulate stored tracks with dummy data; replace with your real stored tracks fetch
async function fetchStoredTracks() {
  // Example stored tracks data: array of arrays of [lon, lat] points
  return [
    [
      [-6.3, 52.1],
      [-6.31, 52.11],
      [-6.32, 52.12],
    ],
    [
      [-6.28, 52.09],
      [-6.29, 52.095],
      [-6.295, 52.1],
    ]
  ];
}

// Show stored tracks as polylines on the map
async function showStoredTracksOnMap() {
  // Avoid duplicate polylines
  if (storedTrackEntities.length > 0) {
    storedTrackEntities.forEach(e => e.show = true);
    return;
  }

  const tracks = await fetchStoredTracks();

  tracks.forEach((trackPoints, i) => {
    const positions = trackPoints.map(pt => Cesium.Cartesian3.fromDegrees(pt[0], pt[1]));
    const polyline = viewer.entities.add({
      id: `storedTrack${i}`,
      polyline: {
        positions,
        width: 3,
        material: Cesium.Color.ORANGE,
        clampToGround: true,
      }
    });
    storedTrackEntities.push(polyline);
  });
}

// Hide stored track polylines
function hideStoredTracksOnMap() {
  storedTrackEntities.forEach(e => e.show = false);
}

// Toggle stored tracks handler
function toggleStoredTracks() {
  showStoredTracks = !showStoredTracks;
  localStorage.setItem(STORED_TRACKS_KEY, showStoredTracks.toString());
  updateToggleUI();
}

// Initialization
initCesium();
updateToggleUI();
fetchPositions();

// Event listeners
toggleBtn.addEventListener('click', toggleStoredTracks);
refreshBtn.addEventListener('click', fetchPositions);
