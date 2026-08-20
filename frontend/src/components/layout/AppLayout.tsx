import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { DemoTourBar } from '../common/DemoTourBar';

export const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#080B16] text-slate-100 flex flex-col font-sans">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-4rem)] pb-24">
          <Outlet />
        </main>
      </div>
      <DemoTourBar />
    </div>
  );
};
