# Hospital Triage Database Design

## Overview

This database supports an emergency department triage system. It records patients, each visit to the ER, the priority (triage level) assigned, the room the patient is placed in, the staff who assess and treat them, vital signs taken during triage, and treatments given.

![Database Schema](schema.png)

---

## 1. Entities Description

| Entity | Description |
|---|---|
| **Patients** | People who come to the hospital. Stores personal and contact info, health card number, and allergies. One patient can have many visits over time. |
| **Priorities** | Triage levels (e.g., Level 1 - Resuscitation to Level 5 - Non-urgent, based on the Canadian Triage and Acuity Scale). Stores the label, description, and target maximum wait time. |
| **Rooms** | Physical rooms/bays in the emergency department (trauma bay, exam room, etc.). Stores room number, type, and current availability. |
| **Staff** | Hospital employees involved in care (doctors, nurses, technicians). Stores name, role, and contact info. |
| **Visits** | A single ER visit by a patient. It ties together the patient, priority, room, triage nurse, and attending physician, and tracks arrival, treatment start, and discharge times. |
| **Vital_Signs** | Measurements recorded for a visit during triage or monitoring (temperature, heart rate, blood pressure, etc.). A visit can have many readings. |
| **Treatments** | Procedures, medications, or tests given during a visit, and the staff member who performed them. |

---

## 2. Attributes Specification

### Patients

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| patient_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique patient identifier |
| first_name | VARCHAR(50) | NOT NULL | Given name |
| last_name | VARCHAR(50) | NOT NULL | Family name |
| date_of_birth | DATE | NOT NULL | Date of birth |
| sex | ENUM('F','M','X') | NOT NULL | Sex on record |
| health_card_number | VARCHAR(20) | UNIQUE | Provincial health card number |
| phone | VARCHAR(20) | | Contact phone |
| emergency_contact | VARCHAR(100) | | Name/phone of emergency contact |
| allergies | TEXT | | Known allergies |

### Priorities

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| priority_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique priority identifier |
| level | TINYINT | NOT NULL, UNIQUE, CHECK (level BETWEEN 1 AND 5) | Triage level (1 = most urgent) |
| label | VARCHAR(30) | NOT NULL | Name, e.g., "Resuscitation", "Emergent" |
| description | VARCHAR(255) | | Meaning of this level |
| max_wait_minutes | INT | NOT NULL | Target maximum wait before being seen |

### Rooms

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| room_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique room identifier |
| room_number | VARCHAR(10) | NOT NULL, UNIQUE | Room label, e.g., "T1", "E4" |
| room_type | ENUM('Trauma','Exam','Observation','Isolation') | NOT NULL | Type of room |
| is_available | BOOLEAN | NOT NULL, DEFAULT TRUE | Whether the room is free |

### Staff

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| staff_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique staff identifier |
| first_name | VARCHAR(50) | NOT NULL | Given name |
| last_name | VARCHAR(50) | NOT NULL | Family name |
| role | ENUM('Doctor','Nurse','Technician') | NOT NULL | Job role |
| email | VARCHAR(100) | UNIQUE | Work email |
| phone | VARCHAR(20) | | Work phone |

### Visits

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| visit_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique visit identifier |
| patient_id | INT | NOT NULL, FOREIGN KEY -> Patients(patient_id) | Patient who is visiting |
| priority_id | INT | NOT NULL, FOREIGN KEY -> Priorities(priority_id) | Assigned triage priority |
| room_id | INT | FOREIGN KEY -> Rooms(room_id), NULL until assigned | Assigned room |
| triage_nurse_id | INT | NOT NULL, FOREIGN KEY -> Staff(staff_id) | Nurse who performed triage |
| physician_id | INT | FOREIGN KEY -> Staff(staff_id), NULL until assigned | Attending physician |
| chief_complaint | VARCHAR(255) | NOT NULL | Reason for visit |
| arrival_time | DATETIME | NOT NULL | When patient arrived |
| treatment_start_time | DATETIME | | When treatment began |
| discharge_time | DATETIME | | When patient left |
| status | ENUM('Waiting','In Treatment','Discharged','Admitted') | NOT NULL, DEFAULT 'Waiting' | Current visit status |

### Vital_Signs

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| vital_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique reading identifier |
| visit_id | INT | NOT NULL, FOREIGN KEY -> Visits(visit_id) | Visit this reading belongs to |
| recorded_at | DATETIME | NOT NULL | When measured |
| temperature_c | DECIMAL(4,1) | | Body temperature (°C) |
| heart_rate | INT | | Beats per minute |
| systolic_bp | INT | | Systolic blood pressure |
| diastolic_bp | INT | | Diastolic blood pressure |
| respiratory_rate | INT | | Breaths per minute |
| oxygen_saturation | INT | CHECK (oxygen_saturation BETWEEN 0 AND 100) | SpO2 % |

### Treatments

| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| treatment_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique treatment identifier |
| visit_id | INT | NOT NULL, FOREIGN KEY -> Visits(visit_id) | Visit the treatment belongs to |
| staff_id | INT | NOT NULL, FOREIGN KEY -> Staff(staff_id) | Staff member who performed it |
| treatment_type | ENUM('Medication','Procedure','Test','Other') | NOT NULL | Category |
| description | VARCHAR(255) | NOT NULL | What was done/given |
| performed_at | DATETIME | NOT NULL | When it was done |

---

## 3. Relationships

| Relationship | Cardinality | Explanation |
|---|---|---|
| Patients -> Visits | One-to-Many (1:N) | A patient can have many visits; each visit belongs to one patient (`Visits.patient_id`). |
| Priorities -> Visits | One-to-Many (1:N) | A priority level can apply to many visits; each visit has one priority (`Visits.priority_id`). |
| Rooms -> Visits | One-to-Many (1:N) | A room is used by many visits over time; a visit is in at most one room (`Visits.room_id`). |
| Staff -> Visits (triage nurse) | One-to-Many (1:N) | A nurse triages many visits; each visit has one triage nurse (`Visits.triage_nurse_id`). |
| Staff -> Visits (physician) | One-to-Many (1:N) | A doctor treats many visits; each visit has at most one attending physician (`Visits.physician_id`). |
| Visits -> Vital_Signs | One-to-Many (1:N) | A visit can have many vital sign readings (`Vital_Signs.visit_id`). |
| Visits -> Treatments | One-to-Many (1:N) | A visit can include many treatments (`Treatments.visit_id`). |
| Staff -> Treatments | One-to-Many (1:N) | A staff member performs many treatments (`Treatments.staff_id`). |

## Notes / Design Decisions

- **Visits** is the central table: it links a patient to a priority, room, and staff for one specific ER visit, so a patient's history is kept without duplicating patient data.
- `room_id` and `physician_id` are nullable because patients wait in the waiting room before being assigned a room or doctor.
- **Staff** is referenced twice by Visits (nurse and physician) using two different foreign keys.
- Priorities is its own table so triage levels and wait targets can be changed without touching visit data.