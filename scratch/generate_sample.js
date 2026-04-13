import * as XLSX from 'xlsx';
import * as fs from 'fs';

const generateSampleData = () => {
    const today = new Date();
    const getExcelDate = (daysAgo) => {
        const date = new Date(today);
        date.setDate(today.getDate() - daysAgo);
        // Excel base date is Dec 30, 1899
        return Math.floor((date.getTime() / (1000 * 60 * 60 * 24)) + 25569);
    };

    const data = [
        {
            "Date": getExcelDate(5),
            "Source": "LinkedIn",
            "Position": "Senior Automation Engineer",
            "Candidate Name": "John Doe",
            "Experience": "8yrs",
            "Designation": "QA Lead",
            "Notice Period": "30 days",
            "Location": "Bangalore",
            "Status ": "Join",
            "Hiring Manager ": "Sachin",
            "Joining date": getExcelDate(-10) // Joined 10 days in future or just represented
        },
        {
            "Date": getExcelDate(12),
            "Source": "Naukri",
            "Position": "Automation Engineer",
            "Candidate Name": "Jane Smith",
            "Experience": "4yrs",
            "Designation": "Software Engineer",
            "Notice Period": "Immediate",
            "Location": "Noida",
            "Status ": "R2 Sch",
            "Hiring Manager ": "Sachin"
        },
        {
            "Date": getExcelDate(20),
            "Source": "Reference",
            "Position": "DevOps Engineer",
            "Candidate Name": "Alice Johnson",
            "Experience": "5yrs",
            "Designation": "SRE",
            "Notice Period": "LWD-20-Nov",
            "Location": "Pune",
            "Status ": "R1 Rej",
            "Hiring Manager ": "Amit"
        },
        {
            "Date": getExcelDate(2),
            "Source": "LinkedIn",
            "Position": "Frontend Developer",
            "Candidate Name": "Bob Wilson",
            "Experience": "3yrs",
            "Designation": "Frontend Dev",
            "Notice Period": "Negotiable",
            "Location": "Remote",
            "Status ": "LOI Shared ",
            "Hiring Manager ": "Sachin",
            "Offered Date": getExcelDate(1)
        },
        {
            "Date": getExcelDate(45),
            "Source": "Direct",
            "Position": "HR Manager",
            "Candidate Name": "Charlie Brown",
            "Experience": "10yrs",
            "Designation": "Asst Manager HR",
            "Notice Period": "90 days",
            "Location": "Mumbai",
            "Status ": "Screen Rej",
            "Hiring Manager ": "Priya"
        },
        {
            "Date": getExcelDate(8),
            "Source": "Naukri",
            "Position": "Backend Developer",
            "Candidate Name": "David Miller",
            "Experience": "6.5yrs",
            "Designation": "Backend Dev",
            "Notice Period": "15 days",
            "Location": "Hyderabad",
            "Status ": "R3 TBS ",
            "Hiring Manager ": "Sachin"
        },
        {
            "Date": getExcelDate(30),
            "Source": "LinkedIn",
            "Position": "QA Automation",
            "Candidate Name": "Eve Adams",
            "Experience": "2yrs",
            "Designation": "Junior QA",
            "Notice Period": "Immediate",
            "Location": "Chennai",
            "Status ": "No Show ",
            "Hiring Manager ": "Amit"
        },
        {
            "Date": getExcelDate(15),
            "Source": "Naukri",
            "Position": "Automation Engineer",
            "Candidate Name": "Frank Wright",
            "Experience": "4.5yrs",
            "Designation": "SDET",
            "Notice Period": "30 days",
            "Location": "Delhi",
            "Status ": "Documentation ",
            "Hiring Manager ": "Sachin"
        }
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Candidates");

    const filePath = 'c:\\Users\\abhishek.johri\\OneDrive - SDET TECH\\Documents\\Talent Acquisition Dashboard\\Sample_Test_Data.xlsx';
    XLSX.writeFile(workbook, filePath);
    console.log(`Sample file created at: ${filePath}`);
};

generateSampleData();
