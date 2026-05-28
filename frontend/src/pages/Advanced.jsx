import { useState } from "react";
import "../styles/Advanced.css";

const Advanced = () => {
  const [aggregationRes, setAggregationRes] = useState([]);
  const [isShown, setIsShown] = useState(false);
  const [popularBreed, setPopularBreed] = useState([]);
  const [showBreed, setShowBreed] = useState(false);
  const [donation, setDonation] = useState(null);
  const [showDonation, setShowDonation] = useState(false);
  const [honorableDonors, setHonorableDonors] = useState([]);
  const [donorsAllShelters, setDonorsAllShelters] = useState([]);

  const handleClick = async () => {
    try {
      const response = await fetch(
        "http://localhost:65530/api/funfact/pets-per-shelter"
      );
      const data = await response.json();
      console.log("Fetched shelter pet data:", data);
      setAggregationRes(data);
      setIsShown(true);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const fetchPopularBreed = async () => {
    try {
      const response = await fetch(
        "http://localhost:65530/api/funfact/most-popular-breed"
      );
      const data = await response.json();
      console.log("Popular breed:", data);
      setPopularBreed(data);
      setShowBreed(true);
    } catch (error) {
      console.error("Error fetching popular breed:", error);
    }
  };

  const totalPets = aggregationRes.reduce((sum, row) => sum + row.COUNT, 0);

  const fetchDonation = async () => {
    try {
      const res = await fetch(
        "http://localhost:65530/api/funfact/total-donations"
      );
      const data = await res.json();
      setDonation(data.total);
      setShowDonation(true);
    } catch (error) {
      console.error("Failed to fetch donation amount:", error);
    }
  };

  const handleShowHonorableDonors = async () => {
    try {
      const response = await fetch(
        "http://localhost:65530/api/honorable-donors"
      );
      const data = await response.json();
      setHonorableDonors(data);
    } catch (error) {
      console.error("Error fetching honorable donors:", error);
    }
  };

  const fetchDonorsAllShelters = async () => {
    try {
      const response = await fetch(
        "http://localhost:65530/api/donors-all-shelters"
      );
      const data = await response.json();
      setDonorsAllShelters(data);
    } catch (error) {
      console.error(
        "Error fetching donors who donated to all shelters:",
        error
      );
    }
  };

  return (
    <div className="advanced">
      <h2>How many pets are held at each shelter?</h2>
      <div className="button-container">
        <button className="fetch-button" onClick={handleClick}>Show</button>
      </div>

      {isShown && (
        <>
          <table className="no-border">
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Number of Pets</th>
              </tr>
            </thead>
            <tbody>
              {aggregationRes.map((row, index) => (
                <tr key={index}>
                  <td>{row.NAME}</td>
                  <td>{row.SHELTERADDRESS}</td>
                  <td>{row.COUNT}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p style={{ marginTop: "20px" }}>
            <strong>Total pets adopted:</strong> {totalPets}
          </p>
        </>
      )}
      <div className="section-divider"></div>
      <h2 style={{ marginTop: "40px" }}>What is the most popular breed?</h2>
      <div className="button-container">
        <button className="fetch-button" onClick={fetchPopularBreed}>Show</button>
      </div>

      {showBreed && (
        <div style={{ marginTop: "20px" }}>
            {popularBreed.length === 1 ? (
              <p className="result-text">
                The most popular breed is <strong>{popularBreed[0].Breed}</strong>, and there are <strong>{popularBreed[0].Count}</strong> of this breed adopted right now.
              </p>
            ) : (
              <p className="result-text">
                It's a tie! The most popular breeds are <strong>{popularBreed.map(b => b.Breed).join(", ")}</strong>, and there are <strong>{popularBreed[0].Count}</strong> of each adopted right now.
              </p>
            )}
        </div>
      )}

      <div className="section-divider"></div>

    <div className="donor-title-box">
      <h2 className="donor-title-text">Honorable Donors</h2>
    </div>

    <div className="donation-section">
      <h3>Total amount of donations we have received since foundation:</h3>
      {showDonation && (
        <p className="donation-amount"><strong>${donation.toLocaleString()}</strong></p>
      )}
      <div className="button-container">
        <button className="fetch-button" onClick={fetchDonation}>Show</button>
      </div>
    </div>

    <div className="section-divider"></div>

    <h3 className="sub-section-header">Donors with more than 3 donations:</h3>
    <div className="button-container">
      <button className="fetch-button" onClick={handleShowHonorableDonors}>Show</button>
    </div>
    <ul className="donor-list">
      {honorableDonors.map((name, idx) => (
        <li key={idx} className="donor-name">{name}</li>
      ))}
    </ul>

    <div className="section-divider"></div>

    <h3 className="sub-section-header" style={{ marginTop: "40px" }}>
      Donors who have donated to <strong>all</strong> shelters:
    </h3>
    <div className="button-container">
      <button className="fetch-button" onClick={fetchDonorsAllShelters}>Show</button>
    </div>
    <ul className="donor-list">
      {donorsAllShelters.map((name, idx) => (
        <li key={idx} className="donor-name">{name}</li>
      ))}
    </ul>


    </div>
    );
};

export default Advanced;
