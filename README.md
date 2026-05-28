# Animal Adoption System #
## Description: ##
This project aims to capture relationships between different entities in a pet adoption system. Each pet belongs to some shelter, and they can be adopted by customers. Furthermore, pet shelters offer extra services such as foster care verification and a lost-and-found system for pet owners and finders. 

## Features ##
Some features include but are not limited to: 
- Add, update, and remove entities and relationships in the database.
- Store and manage pet details (species, breed, name, age, etc).
- Track medical history of pets in the system.
- Track adopters and their adoption history. 
- Record lost-pet records of pet owners; finders of pets are also able to report to shelters.
- Shelters can verify foster care providers, and pet owners/shelters can choose verified foster care providers.

## Queries ##
1. Insert                           (Completed, Allan)
2. Update                           (Completed, Yuqi)
3. Delete                           (Completed, Yuqi)
4. Selection                        (Completed, Allan)
5. Projection                       (Completed, Yuqi)
6. Join                             (Completed, Allan)
7. Aggregation with GROUP BY        (Completed, Jerry)
8. Aggregation with HAVING          (Completed, Jerry)
9. Nested aggregation with GROUP BY (Completed, Jerry)
10. Division                        (Completed, Jerry)

## Tech Stack ##
- Primary language: `Javascript`.
- Backend: `Node.js` with `Express` framework and the `oracledb` module.
- Frontend: `HTML` and `CSS` with `React`.

## Build and Deploy (Project Specific) ##
- Set up 3 terminals
    - Terminal 1: cd into frontend, `npm run dev` to deploy frontend on `http://localhost:5173` (default).
    - Terminal 2: connect to remote with `sh ./scripts/mac/db-tunnel.sh` and enter your CWL. (Must have set up instant client prior to this step)
    - Terminal 3: backend server, cd into backend and run `sh local-start.sh` to deploy on `http://localhost:65530` (set up in backend/.env).
- Changes should take place automatically. 
- The above commands are specific to this project. For other general guides, please visit https://www.students.cs.ubc.ca/~cs-304/resources/javascript-oracle-resources/node-setup.html
- Scripts for running on local machines are not included in git.

## Milestone submissions ##
All milestone deliverables and other related files in pdf format can be found in `/milestonePDFs`

## Contributors (Alphabetical by last name) ##
- Jerry Gai
- Allan Wang
- Yuqi Zhu
