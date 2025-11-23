// Spotify API Explorer
// This is a modern web application that interacts with the Spotify Web API

// API Configuration
const CAT_API_BASE = 'https://api.thecatapi.com/v1';
const CAT_API_KEY = 'YOUR_CAT_API_KEY'; // You can get one from https://thecatapi.com/

// Spotify Direct Links
const SPOTIFY_BASE_URL = 'https://open.spotify.com';
const CREATOR_PLAYLISTS = [
    'Pharrell Williams',
    'The Weeknd',
    'Dua Lipa',
    'Ed Sheeran',
    'Billie Eilish',
    'Taylor Swift',
    'BTS',
    'Drake',
    'Ariana Grande',
    'Beyoncé',
    'The Beatles',
    'Coldplay',
    'BTS',
    'Justin Bieber',
    'Adele',
    'Post Malone',
    'Eminem',
    'Ariana Grande',
    'Travis Scott',
    'Kendrick Lamar',
    'The Weeknd',
    'Billie Eilish',
    'Dua Lipa',
    'Harry Styles',
    'Doja Cat',
    'Olivia Rodrigo',
    'Bad Bunny',
    'Rihanna',
    'Bruno Mars',
    'Imagine Dragons',
    'Maroon 5',
    'Adele',
    'The Kid LAROI',
    'Lil Nas X',
    'Doja Cat',
    'The Kid LAROI',
    'Justin Bieber',
    'Olivia Rodrigo',
    'Doja Cat',
    'The Weeknd',
];

// Global variables
let currentSearchRequest = null;

// Get DOM elements when needed
function getElements() {
    return {
        resultDiv: document.getElementById('result'),
        loadingDiv: document.getElementById('loading'),
        searchInput: document.getElementById('searchInput'),
        searchBtn: document.getElementById('searchBtn'),
        searchType: document.getElementById('searchType'),
        featuredBtn: document.getElementById('featuredBtn'),
        newReleasesBtn: document.getElementById('newReleasesBtn'),
        categoriesBtn: document.getElementById('categoriesBtn'),
        myTopBtn: document.getElementById('myTopBtn')
    };
}

// Initialize the application
window.addEventListener('load', () => {
    showWelcomeMessage();
});

// Initialize the application when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    const elements = getElements();
    
    // Set up search functionality
    if (elements.searchInput && elements.searchBtn) {
        elements.searchBtn.addEventListener('click', performSearch);
        elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }

    // Set up navigation buttons
    if (elements.featuredBtn) elements.featuredBtn.addEventListener('click', getFeaturedPlaylists);
    if (elements.newReleasesBtn) elements.newReleasesBtn.addEventListener('click', getNewReleases);
    if (elements.categoriesBtn) elements.categoriesBtn.addEventListener('click', getCategories);
    if (elements.myTopBtn) elements.myTopBtn.addEventListener('click', getMyTopTracks);
});

// Utility Functions
function showLoading() {
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    const loadingDiv = elements.loadingDiv;
    resultDiv.classList.add('hidden');
    loadingDiv.classList.remove('hidden');
}

function hideLoading() {
    const elements = getElements();
    const loadingDiv = elements.loadingDiv;
    const resultDiv = elements.resultDiv;
    loadingDiv.classList.add('hidden');
    resultDiv.classList.remove('hidden');
}

function showError(message) {
    hideLoading();
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.innerHTML = `
        <h3>❌ Error</h3>
        <p>${message}</p>
        <p>Please try again or check your connection.</p>
    `;
    
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    resultDiv.innerHTML = '';
    resultDiv.appendChild(errorDiv);
    resultDiv.classList.remove('hidden');
}

// UI Functions
function showWelcomeMessage() {
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    resultDiv.innerHTML = `
        <div class="welcome-message">
            <h2>Welcome to Music Explorer</h2>
            <p>Discover and listen to music directly on Spotify</p>
            <div class="welcome-actions">
                <button id="featuredBtn" class="api-button primary">
                    <i class="fas fa-star"></i> Featured Playlists
                </button>
                <button id="newReleasesBtn" class="api-button secondary">
                    <i class="fas fa-compact-disc"></i> New Releases
                </button>
                <button id="categoriesBtn" class="api-button tertiary">
                    <i class="fas fa-list"></i> Browse Categories
                </button>
                <button id="myTopBtn" class="api-button info">
                    <i class="fas fa-chart-line"></i> Spotify Top Tracks
                </button>
            </div>
        </div>
    `;
    
    // Reattach event listeners
    document.getElementById('featuredBtn')?.addEventListener('click', getFeaturedPlaylists);
    document.getElementById('newReleasesBtn')?.addEventListener('click', getNewReleases);
    document.getElementById('categoriesBtn')?.addEventListener('click', getCategories);
    document.getElementById('myTopBtn')?.addEventListener('click', getMyTopTracks);
}

// Navigation Functions
function redirectToSpotify(path) {
    window.open(`${SPOTIFY_BASE_URL}${path}`, '_blank');
}

function createSpotifyLink(path, text) {
    const link = document.createElement('a');
    link.href = `${SPOTIFY_BASE_URL}${path}`;
    link.textContent = text || 'Open in Spotify';
    link.target = '_blank';
    link.className = 'spotify-link';
    return link;
}

// Helper function to create a search URL for an artist
function getArtistSearchUrl(artistName) {
    const encodedName = encodeURIComponent(artistName);
    return `/search/${encodedName}?type=artist`;
}

// Helper function to create a search URL for an artist's top tracks
function getArtistTopTracksUrl(artistName) {
    const encodedName = encodeURIComponent(artistName);
    return `/search/${encodedName}?type=track`;
}

// Feature Functions
function getFeaturedPlaylists() {
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    resultDiv.innerHTML = '<h2>Featured Playlists</h2><p>Click on a playlist to open in Spotify</p>';
    
    const container = document.createElement('div');
    container.className = 'creators-grid';
    
    // Remove duplicates and sort alphabetically
    const uniqueCreators = [...new Set(CREATOR_PLAYLISTS)].sort();
    
    uniqueCreators.forEach(artist => {
        const creatorCard = document.createElement('div');
        creatorCard.className = 'creator-card';
        
        const artistLink = createSpotifyLink(
            getArtistSearchUrl(artist), 
            artist
        );
        
        const topTracksLink = createSpotifyLink(
            getArtistTopTracksUrl(artist),
            'Top Tracks'
        );
        
        creatorCard.innerHTML = `
            <h3>${artist}</h3>
            <div class="creator-actions">
                <span class="artist-link">${artistLink.outerHTML}</span>
                <div class="action-buttons">
                    ${topTracksLink.outerHTML}
                </div>
            </div>
        `;
        
        container.appendChild(creatorCard);
    });
    
    resultDiv.appendChild(container);
}


function getNewReleases() {
    redirectToSpotify('/new-releases');
}

function getCategories() {
    redirectToSpotify('/genre/categories');
}

function getMyTopTracks() {
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    
    const timeRanges = [
        { name: 'Today\'s Top Tracks', path: '/playlist/37i9dQZEVXbMDoHDwVN2tF' },
        { name: 'Weekly Top Tracks', path: '/playlist/37i9dQZEVXbLRQDuF5jeBp' },
        { name: 'Monthly Top Tracks', path: '/playlist/37i9dQZEVXbKj23U1GF4IR' },
        { name: 'All Time Top Tracks', path: '/playlist/37i9dQZEVXbM4UZuIrvHvA' }
    ];
    
    resultDiv.innerHTML = '<h2>Spotify Top Tracks</h2>';
    const list = document.createElement('div');
    list.className = 'top-tracks-list';
    
    timeRanges.forEach(range => {
        const item = document.createElement('div');
        item.className = 'track-item';
        
        const link = createSpotifyLink(range.path, range.name);
        item.appendChild(link);
        list.appendChild(item);
    });
    
    resultDiv.appendChild(list);
}

// Search Function
function performSearch() {
    const elements = getElements();
    const searchInput = elements.searchInput;
    const searchType = elements.searchType;
    
    const query = searchInput.value.trim();
    const type = searchType.value;
    
    if (!query) {
        showError('Please enter a search term');
        return;
    }
    
    // Redirect to Spotify search with the query
    const encodedQuery = encodeURIComponent(query);
    redirectToSpotify(`/search/${encodedQuery}/${type}s`);
}

// Display Functions
function displayTracks() {
    const elements = getElements();
    const resultDiv = elements.resultDiv;
    resultDiv.innerHTML = `
        <div class="search-results">
            <h2>Search for music on Spotify</h2>
            <p>Click the search button to open Spotify with your search query</p>
        </div>
    `;
    hideLoading();
}

function displayAlbums(albums) {
    if (!albums || albums.length === 0) {
        showError('No albums found');
        return;
    }
    
    let html = `
        <div class="albums-container">
            <h3>Albums</h3>
            <div class="grid-container">
    `;
    
    albums.forEach(album => {
        const artists = album.artists.map(artist => artist.name).join(', ');
        
        html += `
            <div class="media-item" data-album-id="${album.id}">
                <img src="${album.images[0]?.url || 'https://via.placeholder.com/300'}" 
                     alt="${album.name}" 
                     class="media-cover"
                     onerror="this.src='https://via.placeholder.com/300'" />
                <div class="media-name" title="${album.name}">${album.name}</div>
                <div class="media-artist">${artists}</div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    addAlbumClickHandlers();
    hideLoading();
}

function displayArtists(artists) {
    if (!artists || artists.length === 0) {
        showError('No artists found');
        return;
    }
    
    let html = `
        <div class="artists-container">
            <h3>Artists</h3>
            <div class="grid-container">
    `;
    
    artists.forEach(artist => {
        html += `
            <div class="media-item" data-artist-id="${artist.id}">
                <img src="${artist.images[0]?.url || 'https://via.placeholder.com/300'}" 
                     alt="${artist.name}" 
                     class="media-cover"
                     style="border-radius: 50%;"
                     onerror="this.src='https://via.placeholder.com/300'" />
                <div class="media-name" title="${artist.name}">${artist.name}</div>
                <div class="media-artist">Artist</div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    addArtistClickHandlers();
    hideLoading();
}

function displayPlaylists(playlists) {
    if (!playlists || playlists.length === 0) {
        showError('No playlists found');
        return;
    }
    
    let html = `
        <div class="playlists-container">
            <h3>Playlists</h3>
            <div class="grid-container">
    `;
    
    playlists.forEach(playlist => {
        html += `
            <div class="media-item" data-playlist-id="${playlist.id}">
                <img src="${playlist.images[0]?.url || 'https://via.placeholder.com/300'}" 
                     alt="${playlist.name}" 
                     class="media-cover"
                     onerror="this.src='https://via.placeholder.com/300'" />
                <div class="media-name" title="${playlist.name}">${playlist.name}</div>
                <div class="media-artist">By ${playlist.owner.display_name}</div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    addPlaylistClickHandlers();
    hideLoading();
}

function displayCategories(categories) {
    if (!categories || categories.length === 0) {
        showError('No categories found');
        return;
    }
    
    let html = `
        <div class="categories-container">
            <h3>Browse Categories</h3>
            <div class="grid-container">
    `;
    
    categories.forEach(category => {
        html += `
            <div class="media-item" data-category-id="${category.id}">
                <img src="${category.icons[0]?.url || 'https://via.placeholder.com/300'}" 
                     alt="${category.name}" 
                     class="media-cover"
                     onerror="this.src='https://via.placeholder.com/300'" />
                <div class="media-name" title="${category.name}">${category.name}</div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    addCategoryClickHandlers();
    hideLoading();
}

// Helper Functions
function formatDuration(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function addTrackClickHandlers() {
    document.querySelectorAll('.track-card').forEach(card => {
        card.addEventListener('click', async () => {
            const trackId = card.getAttribute('data-track-id');
            // Here you would typically play the track using the Web Playback SDK
            // For now, we'll just show a message
            showLoading();
            const trackData = await fetchFromSpotify(`/tracks/${trackId}`);
            if (trackData) {
                const artists = trackData.artists.map(a => a.name).join(', ');
                const albumName = trackData.album.name;
                const releaseDate = new Date(trackData.album.release_date).getFullYear();
                const duration = formatDuration(trackData.duration_ms);
                
                const html = `
                    <div class="track-detail">
                        <div class="track-detail-header">
                            <img src="${trackData.album.images[0]?.url || 'https://via.placeholder.com/300'}" 
                                 alt="${trackData.name}" 
                                 class="track-detail-cover"
                                 onerror="this.src='https://via.placeholder.com/300'" />
                            <div class="track-detail-info">
                                <h2>${trackData.name}</h2>
                                <p class="track-detail-artist">${artists} • ${albumName} • ${releaseDate}</p>
                                <div class="player-controls">
                                    <button class="control-button" title="Previous">
                                        <i class="fas fa-step-backward"></i>
                                    </button>
                                    <button class="control-button primary" title="Play">
                                        <i class="fas fa-play"></i>
                                    </button>
                                    <button class="control-button" title="Next">
                                        <i class="fas fa-step-forward"></i>
                                    </button>
                                </div>
                                <div class="progress-container">
                                    <div class="progress-bar">
                                        <div class="progress" style="width: 0%"></div>
                                    </div>
                                    <div class="time-display">
                                        <span>0:00</span>
                                        <span>${duration}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="track-detail-lyrics">
                            <h3>Lyrics</h3>
                            <p>Lyrics would be displayed here. This requires integration with a lyrics API.</p>
                        </div>
                    </div>
                `;
                
                resultDiv.innerHTML = html;
                hideLoading();
            }
        });
    });
}

function addAlbumClickHandlers() {
    document.querySelectorAll('[data-album-id]').forEach(album => {
        album.addEventListener('click', async () => {
            const albumId = album.getAttribute('data-album-id');
            showLoading();
            const albumData = await fetchFromSpotify(`/albums/${albumId}/tracks`);
            if (albumData) {
                displayTracks(albumData.items);
            }
        });
    });
}

function addArtistClickHandlers() {
    document.querySelectorAll('[data-artist-id]').forEach(artist => {
        artist.addEventListener('click', async () => {
            const artistId = artist.getAttribute('data-artist-id');
            showLoading();
            const [topTracks, albums] = await Promise.all([
                fetchFromSpotify(`/artists/${artistId}/top-tracks?market=US`),
                fetchFromSpotify(`/artists/${artistId}/albums?limit=12`)
            ]);
            
            if (topTracks && albums) {
                const artistName = document.querySelector(`[data-artist-id="${artistId}"] .media-name`).textContent;
                
                let html = `
                    <div class="artist-detail">
                        <h2>${artistName}</h2>
                        <div class="artist-section">
                            <h3>Popular Tracks</h3>
                            <div class="tracks-list">
                `;
                
                topTracks.tracks.slice(0, 5).forEach((track, index) => {
                    const artists = track.artists.map(a => a.name).join(', ');
                    const duration = formatDuration(track.duration_ms);
                    
                    html += `
                        <div class="track-card">
                            <div class="track-number">${index + 1}</div>
                            <div class="track-cover">
                                <img src="${track.album.images[0]?.url || 'https://via.placeholder.com/60'}" 
                                     alt="${track.name}" 
                                     onerror="this.src='https://via.placeholder.com/60'" />
                            </div>
                            <div class="track-info">
                                <div class="track-name">${track.name}</div>
                                <div class="track-artist">${artists}</div>
                            </div>
                            <div class="track-duration">${duration}</div>
                        </div>
                    `;
                });
                
                html += `
                            </div>
                        </div>
                        <div class="artist-section">
                            <h3>Albums</h3>
                            <div class="grid-container">
                `;
                
                albums.items.forEach(album => {
                    html += `
                        <div class="media-item" data-album-id="${album.id}">
                            <img src="${album.images[0]?.url || 'https://via.placeholder.com/300'}" 
                                 alt="${album.name}" 
                                 class="media-cover"
                                 onerror="this.src='https://via.placeholder.com/300'" />
                            <div class="media-name" title="${album.name}">${album.name}</div>
                            <div class="media-artist">${new Date(album.release_date).getFullYear()} • ${album.album_type}</div>
                        </div>
                    `;
                });
                
                html += `
                            </div>
                        </div>
                    </div>
                `;
                
                resultDiv.innerHTML = html;
                addAlbumClickHandlers();
                hideLoading();
            }
        });
    });
}

function addPlaylistClickHandlers() {
    document.querySelectorAll('[data-playlist-id]').forEach(playlist => {
        playlist.addEventListener('click', async () => {
            const playlistId = playlist.getAttribute('data-playlist-id');
            showLoading();
            const playlistData = await fetchFromSpotify(`/playlists/${playlistId}`);
            if (playlistData) {
                const tracks = playlistData.tracks.items.map(item => item.track);
                displayTracks(tracks);
            }
        });
    });
}

function addCategoryClickHandlers() {
    document.querySelectorAll('[data-category-id]').forEach(category => {
        category.addEventListener('click', async () => {
            const categoryId = category.getAttribute('data-category-id');
            showLoading();
            const playlists = await fetchFromSpotify(`/browse/categories/${categoryId}/playlists?limit=12`);
            if (playlists) {
                displayPlaylists(playlists.playlists.items);
            }
        });
    });
}


// COMPLETE IMPLEMENTATION: Show raw JSON response
async function showRawJson() {
    showLoading();

    try {
        // Make a fetch request to the random cat endpoint
        const response = await fetch(`${CAT_API_BASE}/images/search`);

        // Convert response to JSON
        const data = await response.json();

        // Display the raw JSON
        displayJsonData(data);

        // Also log to console for debugging
        console.log('Raw API Response:', data);
        console.log('Response headers:', Array.from(response.headers.entries()));

    } catch (error) {
        console.error('Error fetching JSON:', error);
        showError('Could not fetch JSON data.');
    }
}

// Helper Functions (Already Complete - Use These!)

function displayCatImage(imageUrl, breedName = 'Random Cat', breedInfo = null) {
    hideLoading();

    // Clear existing content
    resultDiv.textContent = '';

    // Create main card container
    const card = document.createElement('div');
    card.className = 'dog-card';

    // Create title
    const title = document.createElement('h3');
    title.textContent = `🐱 ${breedName}`;
    card.appendChild(title);

    // Create image
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = breedName;
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.3s ease';
    img.onload = function() { this.style.opacity = '1'; };
    card.appendChild(img);

    // Add breed details if available
    if (breedInfo) {
        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'breed-details';

        if (breedInfo.temperament) {
            const tempP = document.createElement('p');
            const tempStrong = document.createElement('strong');
            tempStrong.textContent = 'Temperament: ';
            tempP.appendChild(tempStrong);
            tempP.appendChild(document.createTextNode(breedInfo.temperament));
            detailsDiv.appendChild(tempP);
        }

        if (breedInfo.origin) {
            const originP = document.createElement('p');
            const originStrong = document.createElement('strong');
            originStrong.textContent = 'Origin: ';
            originP.appendChild(originStrong);
            originP.appendChild(document.createTextNode(breedInfo.origin));
            detailsDiv.appendChild(originP);
        }

        if (breedInfo.life_span) {
            const lifeP = document.createElement('p');
            const lifeStrong = document.createElement('strong');
            lifeStrong.textContent = 'Life Span: ';
            lifeP.appendChild(lifeStrong);
            lifeP.appendChild(document.createTextNode(`${breedInfo.life_span} years`));
            detailsDiv.appendChild(lifeP);
        }

        if (breedInfo.description) {
            const descP = document.createElement('p');
            const descStrong = document.createElement('strong');
            descStrong.textContent = 'About: ';
            descP.appendChild(descStrong);
            descP.appendChild(document.createTextNode(breedInfo.description));
            detailsDiv.appendChild(descP);
        }

        card.appendChild(detailsDiv);
    }

    // Create info section
    const infoDiv = document.createElement('div');
    infoDiv.className = 'dog-info';

    const urlP = document.createElement('p');
    const urlStrong = document.createElement('strong');
    urlStrong.textContent = 'Image URL: ';
    urlP.appendChild(urlStrong);
    urlP.appendChild(document.createTextNode(imageUrl));
    infoDiv.appendChild(urlP);

    const sourceP = document.createElement('p');
    const sourceStrong = document.createElement('strong');
    sourceStrong.textContent = 'Source: ';
    sourceP.appendChild(sourceStrong);
    sourceP.appendChild(document.createTextNode('The Cat API'));
    infoDiv.appendChild(sourceP);

    const reloadBtn = document.createElement('button');
    reloadBtn.className = 'api-button primary';
    reloadBtn.style.marginTop = '1rem';
    reloadBtn.textContent = '🔄 Get Another Cat';
    reloadBtn.onclick = () => location.reload();
    infoDiv.appendChild(reloadBtn);

    card.appendChild(infoDiv);
    resultDiv.appendChild(card);
}

function displayBreedList(breeds) {
    hideLoading();

    // Clear existing content
    resultDiv.textContent = '';

    // Create breed list container
    const listDiv = document.createElement('div');
    listDiv.className = 'breed-list';

    // Create title
    const title = document.createElement('h3');
    title.textContent = `🐱 All Cat Breeds (${breeds.length} total)`;
    listDiv.appendChild(title);

    // Create description
    const desc = document.createElement('p');
    desc.textContent = 'Here are all the available breeds from The Cat API:';
    listDiv.appendChild(desc);

    // Create breeds container
    const breedsContainer = document.createElement('div');
    breedsContainer.style.marginTop = '1rem';

    // Add breed items
    breeds.forEach(breed => {
        const name = typeof breed === 'string' ? breed : breed.name;
        const origin = typeof breed === 'object' && breed.origin ? breed.origin : '';
        const temperament = typeof breed === 'object' && breed.temperament ? breed.temperament.split(',')[0] : '';

        const breedItem = document.createElement('div');
        breedItem.className = 'breed-item';

        const nameStrong = document.createElement('strong');
        nameStrong.textContent = name;
        breedItem.appendChild(nameStrong);

        if (origin) {
            breedItem.appendChild(document.createElement('br'));
            const originSmall = document.createElement('small');
            originSmall.textContent = `Origin: ${origin}`;
            breedItem.appendChild(originSmall);
        }

        if (temperament) {
            breedItem.appendChild(document.createElement('br'));
            const tempSmall = document.createElement('small');
            tempSmall.textContent = temperament;
            breedItem.appendChild(tempSmall);
        }

        breedsContainer.appendChild(breedItem);
    });

    listDiv.appendChild(breedsContainer);
    resultDiv.appendChild(listDiv);
}

function displayJsonData(jsonData) {
    hideLoading();

    // Clear existing content
    resultDiv.textContent = '';

    // Create JSON display container
    const jsonDiv = document.createElement('div');
    jsonDiv.className = 'json-display';

    // Create title
    const title = document.createElement('h3');
    title.textContent = '📄 Raw JSON Response';
    jsonDiv.appendChild(title);

    // Create description
    const desc = document.createElement('p');
    desc.textContent = 'This is what the API actually returns:';
    jsonDiv.appendChild(desc);

    // Create pre element for JSON
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(jsonData, null, 2);
    jsonDiv.appendChild(pre);

    resultDiv.appendChild(jsonDiv);
}

// Cat Breed Search Functionality
async function handleCatSearch() {
    const breedName = breedSearchInput.value.trim().toLowerCase();
    if (!breedName) {
        showError('Please enter a cat breed to search');
        return;
    }

    showLoading();
    
    try {
        // First, fetch all breeds to find a match
        const response = await fetch(`${CAT_API_BASE}/breeds`, {
            headers: {
                'x-api-key': CAT_API_KEY
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch cat breeds');
        }
        
        const breedsData = await response.json();
        
        // Find the breed that matches the search term
        const matchedBreed = breedsData.find(breed =>
            breed.name.toLowerCase().includes(breedName) ||
            (breed.alt_names && breed.alt_names.toLowerCase().includes(breedName))
        );

        if (!matchedBreed) {
            // Get list of popular breeds for suggestions
            const suggestions = breedsData.slice(0, 5).map(b => b.name).join(', ');
            showError(`Breed "${breedName}" not found. Try: ${suggestions}`);
            return;
        }

        // Fetch images for the matched breed
        const imageResponse = await fetch(`${CAT_API_BASE}/images/search?breed_ids=${matchedBreed.id}&limit=1`, {
            headers: {
                'x-api-key': CAT_API_KEY
            }
        });
        
        if (!imageResponse.ok) {
            throw new Error('Failed to fetch cat images');
        }
        
        const imageData = await imageResponse.json();

        if (imageData && imageData.length > 0) {
            // Display the cat image with info
            displayCatImage(imageData[0].url, matchedBreed.name, matchedBreed);

            // Save to search history in localStorage
            let searchHistory = JSON.parse(localStorage.getItem('breedSearchHistory') || '[]');
            if (!searchHistory.includes(matchedBreed.name)) {
                searchHistory.unshift(matchedBreed.name);
                searchHistory = searchHistory.slice(0, 10); // Keep last 10 searches
                localStorage.setItem('breedSearchHistory', JSON.stringify(searchHistory));
            }

            // Clear the input field after successful search
            breedSearchInput.value = '';

            // Log successful search
            console.log('Search successful for:', matchedBreed.name);
            console.log('Search history:', searchHistory);
        } else {
            showError(`No images found for breed "${matchedBreed.name}".`);
        }
    } catch (error) {
        console.error('Error searching breed:', error);
        showError(`Could not find breed "${breedName}". Try breeds like: Siamese, Persian, Maine Coon`);
    } finally {
        hideLoading();
    }
}

// BONUS FEATURES IMPLEMENTED

// Feature 1: Save favorite breeds
const favorites = JSON.parse(localStorage.getItem('favoriteCats') || '[]');

function saveFavorite(imageUrl, breed) {
    const favorite = { imageUrl, breed, timestamp: Date.now() };
    favorites.push(favorite);
    localStorage.setItem('favoriteCats', JSON.stringify(favorites));
    console.log('Saved to favorites:', favorite);
}

// Feature 2: Download image functionality
function downloadImage(imageUrl, breed) {
    fetch(imageUrl)
        .then(response => response.blob())
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${breed.replace(/\s+/g, '-')}-cat.jpg`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        })
        .catch(error => console.error('Download failed:', error));
}

// Feature 3: Get search history
function getSearchHistory() {
    return JSON.parse(localStorage.getItem('breedSearchHistory') || '[]');
}

// Feature 4: Clear all data
function clearAllData() {
    localStorage.clear();
    console.log('All local data cleared');
}

/*
STUDENT INSTRUCTIONS:

1. START HERE: Complete TODO 1 (getRandomCat) first
   - This is the easiest function to get you started
   - Use The Cat API documentation: https://thecatapi.com/

2. TESTING: After each TODO, test your function by clicking the buttons

3. DEBUGGING TIPS:
   - Open browser Developer Tools (F12)
   - Check the Console tab for error messages
   - Use console.log() to see what data you're getting from the API

4. API ENDPOINTS TO USE:
   - Random cat image: https://api.thecatapi.com/v1/images/search
   - All breeds: https://api.thecatapi.com/v1/breeds
   - Specific breed: https://api.thecatapi.com/v1/images/search?breed_ids={breed-id}

5. IMPORTANT: The Cat API returns arrays, not objects with status!
   - Random image returns: [{url: "...", id: "...", breeds: [...]}]
   - Breeds list returns: [{id: "abys", name: "Abyssinian", ...}, ...]

6. SUCCESS CRITERIA:
   - All 5 buttons work correctly
   - Loading states show while fetching
   - Error handling works when you test with invalid breeds
   - JSON display shows formatted data

7. HAVE FUN! The Cat API is free for basic usage and provides rich breed information,
   making it perfect for learning API integration basics.
*/
