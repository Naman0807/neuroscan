"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useScan } from "@/contexts/ScanContext";
import { Patient, Gender } from "@/types";

export default function PatientsPage() {
  const router = useRouter();
  const { scans, loading: scansLoading } = useScan();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Enhanced mock data with more realistic patient information
  const mockPatients: Patient[] = [
    {
      id: 1,
      patient_id: "PATIENT_001",
      name: "John Doe",
      age: 45,
      gender: Gender.MALE,
      phone: "+1-555-0123",
      email: "john.doe@email.com",
      medical_history: "Hypertension, Type 2 Diabetes",
      created_at: "2024-01-15T10:30:00Z",
      updated_at: "2024-01-15T10:30:00Z",
      scan_count: 3
    },
    {
      id: 2,
      patient_id: "PATIENT_002", 
      name: "Jane Smith",
      age: 32,
      gender: Gender.FEMALE,
      phone: "+1-555-0124",
      email: "jane.smith@email.com",
      medical_history: "No significant medical history",
      created_at: "2024-01-16T14:20:00Z",
      updated_at: "2024-01-16T14:20:00Z",
      scan_count: 1
    },
    {
      id: 3,
      patient_id: "PATIENT_003",
      name: "Robert Johnson",
      age: 58,
      gender: Gender.MALE,
      phone: "+1-555-0125",
      email: "robert.johnson@email.com",
      medical_history: "Coronary artery disease, previous stroke",
      created_at: "2024-01-10T09:15:00Z",
      updated_at: "2024-01-20T16:45:00Z",
      scan_count: 7
    },
    {
      id: 4,
      patient_id: "PATIENT_004",
      name: "Emily Davis",
      age: 28,
      gender: Gender.FEMALE,
      phone: "+1-555-0126",
      email: "emily.davis@email.com",
      medical_history: "Migraine headaches",
      created_at: "2024-01-18T11:30:00Z",
      updated_at: "2024-01-18T11:30:00Z",
      scan_count: 2
    },
    {
      id: 5,
      patient_id: "PATIENT_005",
      name: "Michael Wilson",
      age: 67,
      gender: Gender.MALE,
      phone: "+1-555-0127",
      email: "michael.wilson@email.com",
      medical_history: "Alzheimer's disease, hypertension",
      created_at: "2024-01-05T13:45:00Z",
      updated_at: "2024-01-22T10:20:00Z",
      scan_count: 12
    }
  ];

  useEffect(() => {
    // Extract unique patients from scan data
    const uniquePatients = Array.from(
      new Map(
        scans.map(scan => [
          scan.patient_id,
          {
            id: parseInt(scan.patient_id.replace('PATIENT_', '')) || scan.id,
            patient_id: scan.patient_id,
            name: `Patient ${scan.patient_id.replace('PATIENT_', '')}`,
            age: 30, // Default age - would come from patient API
            gender: Gender.OTHER, // Default gender - would come from patient API
            phone: "+1-555-0000", // Default phone - would come from patient API
            email: `patient${scan.patient_id.replace('PATIENT_', '')}@neuroscan.ai`, // Default email - would come from patient API
            medical_history: "No medical history recorded", // Default - would come from patient API
            created_at: scan.created_at,
            updated_at: scan.updated_at,
            scan_count: scans.filter(s => s.patient_id === scan.patient_id).length
          }
        ])
      ).values()
    );
    
    setPatients(uniquePatients);
    setLoading(false);
  }, [scans]);

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.patient_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (patient.medical_history && patient.medical_history.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getGenderInfo = (gender: string) => {
    switch (gender) {
      case Gender.MALE: 
        return { 
          color: 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300', 
          icon: 'M21 15a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 0 1 2-2h8a2 2 0 012 2v1m-6 0h6m-6 0v6a2 2 0 002 2h8a2 2 0 002-2v-6'
        };
      case Gender.FEMALE: 
        return { 
          color: 'bg-secondary-100 dark:bg-secondary-900/20 text-secondary-700 dark:text-secondary-300', 
          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        };
      case Gender.OTHER: 
        return { 
          color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300', 
          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        };
      default: 
        return { 
          color: 'bg-neutral-100 dark:bg-neutral-900/20 text-neutral-700 dark:text-neutral-300', 
          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRiskLevel = (scanCount: number) => {
    if (scanCount >= 10) return { level: 'High', color: 'text-error-600 bg-error-100 dark:bg-error-900/20' };
    if (scanCount >= 5) return { level: 'Medium', color: 'text-warning-600 bg-warning-100 dark:bg-warning-900/20' };
    return { level: 'Low', color: 'text-success-600 bg-success-100 dark:bg-success-900/20' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gradient mb-2">Patient Management</h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Comprehensive patient records and medical history tracking
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/scans"
              className="px-4 py-2 bg-white/50 dark:bg-neutral-800/50 hover:bg-white/70 dark:hover:bg-neutral-700/50 border border-white/20 dark:border-neutral-700 rounded-xl transition-all duration-200 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>View Scans</span>
            </Link>
            <button
              onClick={() => router.refresh()}
              className="px-4 py-2 bg-white/50 dark:bg-neutral-800/50 hover:bg-white/70 dark:hover:bg-neutral-700/50 border border-white/20 dark:border-neutral-700 rounded-xl transition-all duration-200 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Refresh</span>
            </button>
            <button
              onClick={() => router.push("/patients/new")}
              className="px-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-medium rounded-xl transition-all duration-200 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m-6 0h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Add Patient</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="glass-card p-6 animate-slide-in" style={{ animationDelay: '0.1s' }}>
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Search Patients
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, ID, email, or medical history..."
                className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-neutral-800/50 border border-white/20 dark:border-neutral-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 dark:placeholder-neutral-400"
              />
            </div>
          </div>
          
          <div className="flex items-end space-x-3">
            <div className="flex items-center bg-white/50 dark:bg-neutral-800/50 border border-white/20 dark:border-neutral-700 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-lg transition-all duration-200 ${
                  viewMode === 'grid' 
                    ? 'bg-white dark:bg-neutral-700 text-primary-600 dark:text-primary-400' 
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 0 1 2-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 0 1 2-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 0 1 2-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 0 1 2-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-2 rounded-lg transition-all duration-200 ${
                  viewMode === 'table' 
                    ? 'bg-white dark:bg-neutral-700 text-primary-600 dark:text-primary-400' 
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-xl flex items-center space-x-3 animate-fade-in">
          <div className="w-5 h-5 bg-error-500 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-error-700 dark:text-error-300 text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-600 dark:text-neutral-400">Loading patients...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Showing <span className="font-medium text-neutral-900 dark:text-neutral-100">{filteredPatients.length}</span> patient{filteredPatients.length !== 1 ? "s" : ""}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500">
              Total: {patients.length} patients
            </p>
          </div>

          {/* No Patients Found */}
          {filteredPatients.length === 0 ? (
            <div className="glass-card p-12 text-center animate-slide-in">
              <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">No patients found</h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                {searchTerm 
                  ? "Try adjusting your search terms or filters."
                  : "Get started by adding your first patient to the system."
                }
              </p>
              <button
                onClick={() => router.push("/patients/new")}
                className="px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-semibold rounded-xl transition-all duration-200 inline-flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>Add First Patient</span>
              </button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPatients.map((patient, index) => {
                    const genderInfo = getGenderInfo(patient.gender);
                    const riskInfo = getRiskLevel(patient.scan_count || 0);
                    
                    return (
                      <div key={patient.id} className="glass-card p-6 hover:scale-105 transition-all duration-200 animate-slide-in" style={{ animationDelay: `${index * 0.1}s` }}>
                        {/* Patient Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-lg">
                                {patient.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">{patient.name}</h3>
                              <p className="text-sm text-neutral-500 dark:text-neutral-400">{patient.patient_id}</p>
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${riskInfo.color}`}>
                            {riskInfo.level} Risk
                          </div>
                        </div>

                        {/* Patient Info */}
                        <div className="space-y-3 mb-4">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-neutral-600 dark:text-neutral-400">Age</span>
                            <span className="font-medium text-neutral-900 dark:text-neutral-100">{patient.age} years</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-neutral-600 dark:text-neutral-400">Gender</span>
                            <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${genderInfo.color}`}>
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={genderInfo.icon} />
                              </svg>
                              <span>{patient.gender}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-neutral-600 dark:text-neutral-400">Scans</span>
                            <span className="font-medium text-neutral-900 dark:text-neutral-100">{patient.scan_count || 0}</span>
                          </div>
                        </div>

                        {/* Medical History Preview */}
                        {patient.medical_history && (
                          <div className="mb-4 p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg">
                            <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Medical History</p>
                            <p className="text-sm text-neutral-700 dark:text-neutral-300 line-clamp-2">
                              {patient.medical_history}
                            </p>
                          </div>
                        )}

                        {/* Contact Info */}
                        <div className="space-y-2 mb-4 text-sm">
                          {patient.email && (
                            <div className="flex items-center space-x-2 text-neutral-600 dark:text-neutral-400">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              <span className="truncate">{patient.email}</span>
                            </div>
                          )}
                          {patient.phone && (
                            <div className="flex items-center space-x-2 text-neutral-600 dark:text-neutral-400">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              <span>{patient.phone}</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-2">
                          <Link
                            href={`/patients/${patient.id}`}
                            className="flex-1 px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors text-center"
                          >
                            View Details
                          </Link>
                          <Link
                            href={`/scans?patient_id=${patient.patient_id}`}
                            className="flex-1 px-3 py-2 bg-white/50 dark:bg-neutral-800/50 hover:bg-white/70 dark:hover:bg-neutral-700/50 border border-white/20 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-sm font-medium rounded-lg transition-all duration-200 text-center"
                          >
                            View Scans
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Table View */}
              {viewMode === 'table' && (
                <div className="glass-card overflow-hidden animate-slide-in" style={{ animationDelay: '0.2s' }}>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white/50 dark:bg-neutral-800/50 border-b border-white/20 dark:border-neutral-700">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Patient
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Medical History
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Scans
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Risk Level
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 dark:divide-neutral-700">
                        {filteredPatients.map((patient, index) => {
                          const genderInfo = getGenderInfo(patient.gender);
                          const riskInfo = getRiskLevel(patient.scan_count || 0);
                          
                          return (
                            <tr key={patient.id} className="hover:bg-white/30 dark:hover:bg-neutral-800/30 transition-colors animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">
                                      {patient.name.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                      {patient.name}
                                    </div>
                                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                                      {patient.patient_id} • {patient.age} years
                                    </div>
                                    <div className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium ${genderInfo.color} mt-1`}>
                                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={genderInfo.icon} />
                                      </svg>
                                      <span>{patient.gender}</span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-neutral-900 dark:text-neutral-100">
                                  {patient.email && (
                                    <div className="flex items-center space-x-1">
                                      <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                      </svg>
                                      <span className="truncate max-w-[150px]">{patient.email}</span>
                                    </div>
                                  )}
                                  {patient.phone && (
                                    <div className="flex items-center space-x-1 text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                      </svg>
                                      <span>{patient.phone}</span>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm text-neutral-700 dark:text-neutral-300 max-w-xs">
                                  {patient.medical_history ? (
                                    <p className="line-clamp-2">{patient.medical_history}</p>
                                  ) : (
                                    <span className="text-neutral-400 dark:text-neutral-500 italic">No history recorded</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                  {patient.scan_count || 0}
                                </div>
                                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                                  Last: {formatDate(patient.updated_at)}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${riskInfo.color}`}>
                                  {riskInfo.level}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Link
                                    href={`/patients/${patient.id}`}
                                    className="text-primary-600 hover:text-primary-500 transition-colors"
                                  >
                                    View
                                  </Link>
                                  <span className="text-neutral-300 dark:text-neutral-600">|</span>
                                  <Link
                                    href={`/scans?patient_id=${patient.patient_id}`}
                                    className="text-success-600 hover:text-success-500 transition-colors"
                                  >
                                    Scans
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}