import React, { useState, useEffect, useRef } from 'react';

import { useParams } from "react-router-dom"
import './StoreDetail.css'; // Your CSS file
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { act } from 'react';
import facebook from "../../assets/facebook.png"
import youtube from "../../assets/youtube.png"
import twitter from "../../assets/twitter.png"
import mail from "../../assets/mail.png"
import insta from "../../assets/insta.jpg"


delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: iconRetina,
    iconUrl: iconUrl,
    shadowUrl: shadowUrl,
});





const StoreDetail = () => {
    const [store, setStore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const { id } = useParams()


    const servicesRef = useRef(null);
    const productsRef = useRef(null);



    useEffect(() => {
        const fetchStore = async () => {
            try {
                setLoading(true);
                const response = await fetch(`http://localhost:4000/api/stores/${id}`);

                if (!response.ok) throw new Error('Failed to fetch store data');
                const data = await response.json();
                console.log(data)

                // Geocode if latitude/longitude not present
                if (!data.location.latitude || !data.location.longitude) {
                    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?city=${data.location.city}&country=India&format=json`);
                    const geoData = await geoRes.json();
                    if (geoData.length > 0) {
                        data.location.latitude = parseFloat(geoData[0].lat);
                        data.location.longitude = parseFloat(geoData[0].lon);
                    }
                }

                setStore(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStore();
    }, [id]);


    useEffect(() => {
        const scrollInterval = setInterval(() => {
            if (servicesRef.current) {
                const { scrollLeft, scrollWidth, clientWidth } = servicesRef.current;
                if (scrollLeft + clientWidth >= scrollWidth) {
                    servicesRef.current.scrollTo({ left: 0, behavior: "smooth" });
                } else {
                    servicesRef.current.scrollBy({ left: 200, behavior: "smooth" });
                }
            }

            if (productsRef.current) {
                const { scrollLeft, scrollWidth, clientWidth } = productsRef.current;
                if (scrollLeft + clientWidth >= scrollWidth) {
                    productsRef.current.scrollTo({ left: 0, behavior: "smooth" });
                } else {
                    productsRef.current.scrollBy({ left: 200, behavior: "smooth" });
                }
            }
        }, 1000); // scroll every 1 second

        return () => clearInterval(scrollInterval);
    }, []);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading store information...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div className="error-card">
                    <h3>Oops! Something went wrong</h3>
                    <p>{error}</p>
                    <button className="btn-primary" onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!store) {
        return (
            <div className="error-container">
                <div className="error-card">
                    <h3>Store Not Found</h3>
                    <p>The store you're looking for doesn't exist.</p>
                </div>
            </div>
        );
    }

    console.log()





    return (
        <div className="store-detail-page">
            {/* Hero Section */}
            <div className="hero-section">
                {store.coverImage ? (
                    <img src={`http://localhost:4000/${store.coverImage}`} alt={store.storeName} className="hero-image" />
                ) : (
                    <div className="hero-placeholder"></div>
                )}
                <div className="hero-overlay"></div>

                <div className="container">
                    <div className="hero-content">
                        {/* <button className="back-button" onClick={() => window.history.back()}>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Back to Listings
                        </button> */}


                        <div className="store-header-card">
                            <div className="store-logo-section">
                                {store.logoImage ? (
                                    <img src={`http://localhost:4000/${store.logoImage}`} alt={store.storeName} className="store-logo" />
                                ) : (
                                    <div className="store-logo-placeholder">
                                        {store.storeName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="store-info">
                                <div className="store-title-section">
                                    <h1 className="store-name">{store.storeName}</h1>
                                    <div className="store-meta">
                                        <span className="category-badge">{store.category}</span>
                                        <span className={`plan-badge plan-${store.plan.toLowerCase()}`}>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.283.95l-3.523 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z" />
                                            </svg>
                                            {store.plan}
                                        </span>
                                    </div>
                                </div>

                                {store.location && (
                                    <div className="location-info">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="currentColor" />
                                        </svg>
                                        <span>{store.location.city}, {store.location.district} - {store.location.pincode}</span>
                                    </div>
                                )}

                                <div className="action-buttons">
                                    <button className="btn-primary">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 9.98528 14.4853 12 12 12C9.51472 12 7.5 9.98528 7.5 7.5C7.5 5.01472 9.51472 3 12 3C14.4853 3 16.5 5.01472 16.5 7.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        Contact Now
                                    </button>

                                    <button className="btn-secondary">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="currentColor" />
                                        </svg>
                                        Save to Favorites
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <div className='nav'>
                    <button
                        className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        Overview
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'services' ? 'active' : ''}`}
                        onClick={() => setActiveTab('services')}
                    >
                        Services
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'products' ? 'active' : ''}`}
                        onClick={() => setActiveTab('products')}
                    >
                        Products
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'gallery' ? 'active' : ''}`}
                        onClick={() => setActiveTab('gallery')}
                    >
                        Gallery
                    </button>

                    <button
                        className={`tab-button ${activeTab === 'map' ? 'active' : ''}`}
                        onClick={() => setActiveTab('map')}
                    >
                        Map
                    </button>


                </div>

                <div className="container">

                    <div className="content-layout">

                        <div className="content-main">



                            {/* Tab Content */}
                            <div className="tab-content">
                                {/* ✅ Overview tab shows ALL */}
                                {activeTab === "overview" && (
                                    <>
                                        {/* Description + Review */}
                                        <div className="content-card">
                                            <h3>Description</h3>
                                            {store.description ? (
                                                <div className="about-content">
                                                    <p className="description">{store.description}</p>

                                                    {store.aboutMe && (
                                                        <div className="about-me-section">
                                                            <h4>About Me</h4>
                                                            <p className="about-me">{store.aboutMe}</p>
                                                        </div>
                                                    )}

                                                    {store.review && (
                                                        <div className="review-section">
                                                            <h4>Customer Reviews</h4>
                                                            <div className="review-card">
                                                                <p>{store.review}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="no-content"><p>No description available.</p></div>
                                            )}
                                        </div>

                                        {/* Services */}
                                        <div className="content-card">
                                            <h3>Our Services</h3>
                                            {store.services && store.services.length > 0 ? (
                                                <div className={store.services.length > 1 ? "card-carousel" : ""}>
                                                    {store.services.map((service, index) => (
                                                        <div key={index} className="mini-card">
                                                            <img src={`http://localhost:4000/${service.image}`} alt={service.name} />
                                                            <h4>{service.name}</h4>
                                                            <p>{service.description}</p>
                                                            {service.price && <span className="price">${service.price}</span>}
                                                        </div>
                                                    ))}
                                                </div>

                                            ) : (
                                                <div className="no-content"><p>No services available.</p></div>
                                            )}
                                        </div>



                                        {/* Products */}
                                        <div className="content-card">
                                            <h3>Our Products</h3>
                                            {store.products && store.products.length > 0 ? (
                                                  <div className={store.products.length > 1 ? "card-carousel" : "single-card"}>
    {store.products.map((product, index) => (
      <div key={index} className="mini-card">
        <img
          src={`http://localhost:4000/${product.image}`}
          alt={product.title}
        />
        <h4>{product.title}</h4>
        <p>{product.description}</p>
        
      </div>
    ))}
  </div>
                                            ) : (
                                                <div className="no-content"><p>No products available.</p></div>
                                            )}
                                        </div>

                                        {/* Gallery */}
                                        <div className="content-card">
                                            <h3>Gallery</h3>
                                            {store.galleryImages && store.galleryImages.length > 0 ? (
                                                <div className="gallery-grid">
                                                    {store.galleryImages.map((image, index) => (
                                                        <div key={index} className="gallery-item">
                                                            <img src={`http://localhost:4000/${image}`} alt={`Gallery ${index + 1}`} />
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="no-content"><p>No gallery available.</p></div>
                                            )}
                                        </div>
                                        {store.location && store.location.latitude && store.location.longitude && (
                                            <div className="content-card" id='map'>
                                                <h3>Location</h3>

                                                <div className="map-container">
                                                    {/* This would be replaced with an actual map component */}
                                                    <div style={{
                                                        height: '200px',
                                                        background: '#f1f5f9',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderRadius: '15px'
                                                    }}>
                                                        <div
                                                            dangerouslySetInnerHTML={{ __html: store.location.maplink }}
                                                            style={{ width: '100%', height: '100%' }}
                                                        />

                                                    </div>



                                                </div>

                                                <div className="address-info" style={{ marginTop: '10px' }}>
                                                    {store.location.city}, {store.location.district} - {store.location.pincode}
                                                </div>
                                            </div>
                                        )}

                                    </>
                                )}




                                {activeTab === "services" && (
                                    <div className="content-card">
                                        <h3>Our Services</h3>
                                        {store.services && store.services.length > 0 ? (
                                            <div className="card-carousel" ref={servicesRef}>
                                                {store.services.map((service, index) => (
                                                    <div key={index} className="mini-card">
                                                        <img
                                                            src={`http://localhost:4000/${service.image}`}
                                                            alt={service.title}
                                                        />
                                                        <h4>{service.title}</h4>
                                                        <p>{service.description}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="no-content">
                                                <p>No services listed for this store.</p>
                                            </div>
                                        )}
                                    </div>
                                )}





                                {activeTab === "products" && (
                                    <div className="content-card">
                                        <h3>Our Products</h3>
                                        {store.products && store.products.length > 0 ? (
                                            <div className="card-carousel" ref={productsRef}>
                                                {store.products.map((product, index) => (
                                                    <div key={index} className="mini-card">
                                                        <img
                                                            src={`http://localhost:4000/${product.image}`}
                                                            alt={product.title}
                                                        />
                                                        <h4>{product.title}</h4>
                                                        <p>{product.description}</p>
                                                        <span className="price">₹{product.price}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="no-content">
                                                <p>No products listed for this store.</p>
                                            </div>
                                        )}
                                    </div>
                                )}



                                {activeTab === "gallery" && (
                                    <div className="content-card">
                                        <h3>Gallery</h3>
                                        {store.galleryImages && store.galleryImages.length > 0 ? (
                                            <div className="gallery-grid">
                                                {store.galleryImages.map((image, index) => (
                                                    <div key={index} className="gallery-item">
                                                        <img
                                                            src={`http://localhost:4000/${image}`}
                                                            alt={`Gallery ${index + 1}`}
                                                        />
                                                        <div className="gallery-overlay">
                                                            <button className="gallery-view-btn">View</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="no-content">
                                                <p>No gallery images available for this store.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeTab === "map" && store.location && (
                                    <div className="content-card" id="map">
                                        <h3>Location</h3>
                                        <div className="map-container" style={{ height: '300px', borderRadius: '15px', overflow: 'hidden' }}>
                                            <div
                                                dangerouslySetInnerHTML={{ __html: store.location.maplink }}
                                                style={{ width: '100%', height: '100%' }}
                                            />
                                        </div>
                                        <div className="address-info" style={{ marginTop: '10px' }}>
                                            {store.location.city}, {store.location.district} - {store.location.pincode}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>





                        {/* Sidebar */}
                        <div className="sidebar-card">
                            <div className="card-cover">
                                <img src={`http://localhost:4000/${store.coverImage}` || "default-cover.jpg"} alt="Cover" />
                                <div className="profile-img">
                                    <img src={`http://localhost:4000/${store.logoImage}` || "default-profile.jpg"} alt="Profile" />
                                </div>
                            </div>

                            <div className="added-by">
                                <span>Added By</span>
                                <h3>{store.addedByName}</h3>
                            </div>

                            <div className="contact-list">
                                {store.socialMediaLinks?.email && (
                                    <div className="contact-item">
                                        <svg>...</svg>
                                        <a href={`mailto:${store.socialMediaLinks.email}`}>
                                            {store.socialMediaLinks.email}
                                        </a>
                                    </div>
                                )}
                                {store.phoneNumber && (
                                    <div className="contact-item">
                                        <svg>...</svg>
                                        <a href={`tel:${store.phoneNumber}`}>{store.phoneNumber}</a>
                                    </div>
                                )}
                                {store.websiteLink && (
                                    <div className="contact-item">
                                        <svg>...</svg>
                                        <a href={store.websiteLink} target="_blank">{store.websiteLink}</a>
                                    </div>
                                )}
                            </div>

                            <div className="social">
                                {store.socialMediaLinks?.facebook && (
                                    <div className="social-item">
                                        <a href={store.socialMediaLinks.facebook} className="facebook"><img src={facebook} alt="" srcset="" /></a>
                                    </div>
                                )}
                                {store.socialMediaLinks?.instagram && (
                                    <div className="social-item">
                                        <a href={store.socialMediaLinks.instagram} className="instagram"><img src={insta} alt="" srcset="" /></a>
                                    </div>
                                )}
                                {store.socialMediaLinks?.youtube && (
                                    <div className="social-item">
                                        <a href={store.socialMediaLinks.youtube} className="youtube"><img src={youtube} alt="" srcset="" /></a>
                                    </div>
                                )}
                                {store.socialMediaLinks?.email && (
                                    <div className="social-item">
                                        <a href={store.socialMediaLinks.email} className="whatsapp"><img src={mail} alt="" srcset="" /></a>
                                    </div>
                                )}
                                {store.socialMediaLinks?.twitter && (
                                    <div className="social-item">
                                        <a href={store.socialMediaLinks.twitter} className="whatsapp"><img src={twitter} alt="" srcset="" /></a>
                                    </div>
                                )}
                            </div>

                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default StoreDetail;