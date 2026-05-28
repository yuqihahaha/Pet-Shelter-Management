import React from "react";
import { useEffect, useState } from "react";
import "../styles/Home.css";
import petHouseRed from "../assets/pet-house-red.svg"
import petHouseYellow from "../assets/pet-house-yellow.svg"
import petHouseBlue from "../assets/pet-house-blue.svg"
import petHouseGreen from "../assets/pet-house-green.svg"
const Home = () => {
  const [dbStatus, setDbStatus] = useState(" unknown");

  useEffect(() => {
    console.log("useEffect triggered! Fetching database status...");
    const checkDbConnection = async () => {
      try {
        const response = await fetch(
          "http://localhost:65530/api/check-db-connection"
        );
        const data = await response.text();
        console.log("Current connection " + data);
        setDbStatus(data);
      } catch (error) {
        console.error(error);
      }
    };
    checkDbConnection();
  }, []);

  
  return (
    <div className="home">
      <h1>Pet Adoption System</h1>
      <div className="pet-shelters">
        <img src={petHouseRed} />
        <img src={petHouseYellow} />
        <img src={petHouseBlue} />
        <img src={petHouseGreen} />
      </div>
      <h3>
        Database Connection Status: 
        <span id="dbStatus">{dbStatus}</span>
      </h3>
    </div>
  );
};

export default Home;
