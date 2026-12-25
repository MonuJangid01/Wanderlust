mapboxgl.accessToken = mapToken;

// Only draw the map when the listing has a saved location
if (listing.geometry && listing.geometry.coordinates && listing.geometry.coordinates.length) {
    const map = new mapboxgl.Map({
        container: 'map', // container ID
        center: listing.geometry.coordinates, // [lng, lat]
        style: "mapbox://styles/mapbox/streets-v12",
        zoom: 9 // starting zoom
    });

    // setText treats the title as plain text, never as HTML
    new mapboxgl.Marker({ color: "red" })
        .setLngLat(listing.geometry.coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 25 })
            .setText(`${listing.title}: exact location provided after booking`))
        .addTo(map);
}
