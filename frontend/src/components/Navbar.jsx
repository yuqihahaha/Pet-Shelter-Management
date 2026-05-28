import React from "react";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import homeIcon from "../assets/home.svg";
import managementIcon from "../assets/cat.svg";
import viewIcon from "../assets/view.svg";
import advancedViewIcon from "../assets/advanced-view.svg";


const Navbar = () => {
  return (
    <div className="Navbar">
      <ul className="Navlinks">
        <li>
          <Link to="/">
            <div className="Navlink">
              <img src={homeIcon} alt="home" />
              <p>Home</p>
            </div>
          </Link>
        </li>
        <li>
          <Link to="/Management">
            <div className="Navlink">
              <img src={managementIcon} alt="management" />
              <p>Management</p>
            </div>
          </Link>
        </li>
        <li>
          <Link to="/Viewing">
            <div className="Navlink">
              <img src={viewIcon} alt="view" />
              <p>Viewing</p>
            </div>
          </Link>
        </li>
        <li>
          <Link to="/fun-facts">
            <div className="Navlink">
              <img src={advancedViewIcon} alt="advanced" />
              <p>Fun Facts</p>
            </div>
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Navbar;
