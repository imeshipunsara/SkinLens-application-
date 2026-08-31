import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CameraScan from './components/CameraScan';
import DetectionResult from './components/DetectionResult';
import HumanVerificationForm from './components/HumanVerificationForm';
import ClinicalReport from './components/ClinicalReport';
import AdminDashboard from './components/AdminDashboard';
import AdminAuth from './components/AdminAuth';
import StandaloneScriptsInfo from './components/StandaloneScriptsInfo';
import MedicineScanner from './components/MedicineScanner';
import Footer from './components/Footer';

const API_BASE_URL = 'http://127.0.0.1:5000';

function App() {
  const [activeTab, setActiveTab] = useState('scan'); // 'scan', 'admin', 'scripts'
  const [scanStep, setScanStep] = useState(1); // 1: CameraScan, 2: DetectionResult, 3: HumanVerificationForm, 4: ClinicalReport
  const [scanData, setScanData] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);

  // Admin Auth State
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem("skinlense_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`);
      if (res.ok) {
        setApiOnline(true);
      } else {
        setApiOnline(false);
      }
    } catch {
      setApiOnline(false);
    }
  };

  const handleScanComplete = (data) => {
    setScanData(data);
    setScanStep(2);
  };

  const handleProceedToVerification = () => {
    setScanStep(3);
  };

  const handleSubmitVerification = (report) => {
    setReportData(report);
    setScanStep(4);
  };

  const handleNewScan = () => {
    setScanData(null);
    setReportData(null);
    setScanStep(1);
    setActiveTab('scan');
  };

  const handleAdminLogin = (adminData) => {
    setAdminUser(adminData);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("skinlense_admin_token");
    localStorage.removeItem("skinlense_admin_user");
    setAdminUser(null);
  };

  return (
    <>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        apiOnline={apiOnline}
      />

      <main style={{ flex: 1, padding: '1rem 0' }}>
        <div className="container">
          {activeTab === 'scan' && (
            <>
              {scanStep === 1 && (
                <CameraScan
                  onScanComplete={handleScanComplete}
                  apiBaseUrl={API_BASE_URL}
                />
              )}

              {scanStep === 2 && (
                <DetectionResult
                  scanData={scanData}
                  onProceedToVerification={handleProceedToVerification}
                  onRescan={handleNewScan}
                  apiBaseUrl={API_BASE_URL}
                />
              )}

              {scanStep === 3 && (
                <HumanVerificationForm
                  scanData={scanData}
                  onSubmitVerification={handleSubmitVerification}
                  onBack={() => setScanStep(2)}
                  apiBaseUrl={API_BASE_URL}
                />
              )}

              {scanStep === 4 && (
                <ClinicalReport 
                  reportData={reportData} 
                  onNewScan={handleNewScan} 
                  onOpenMedicineScanner={() => setActiveTab('medicine')}
                  apiBaseUrl={API_BASE_URL} 
                />
              )}
            </>
          )}

          {activeTab === 'medicine' && (
            <MedicineScanner apiBaseUrl={API_BASE_URL} />
          )}

          {activeTab === 'admin' && (
            adminUser ? (
              <AdminDashboard
                adminUser={adminUser}
                onLogout={handleAdminLogout}
                apiBaseUrl={API_BASE_URL}
              />
            ) : (
              <AdminAuth
                onLoginSuccess={handleAdminLogin}
                apiBaseUrl={API_BASE_URL}
              />
            )
          )}

          {activeTab === 'scripts' && (
            <StandaloneScriptsInfo />
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
