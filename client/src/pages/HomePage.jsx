import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { Activity, Shield, Zap, FileText } from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-surface">
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-pink-50 to-white -z-10" />
        
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center justify-center p-2 bg-primary-light rounded-full mb-8">
            <span className="text-primary font-bold text-sm px-4">Powered by Gemini AI</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-text-primary tracking-tight mb-8">
            Medical Reports, <br />
            <span className="text-primary">Decoded instantly.</span>
          </h1>
          
          <p className="mt-4 max-w-2xl text-xl text-text-secondary mx-auto mb-10">
            Upload your medical reports and get instant, easy-to-understand summaries and severity alerts powered by advanced AI. 
            No more medical jargon confusion.
          </p>
          
          <div className="flex justify-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button className="text-lg px-8 py-4">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button className="text-lg px-8 py-4">Get Started Free</Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" className="text-lg px-8 py-4">Sign In</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-text-primary mb-4">Why use MedAI Analyzer?</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">We've built this tool following Dooper's strict design principles to give you the most premium experience.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <Card className="text-center" hoverEffect>
              <div className="mx-auto bg-primary-light w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Instant Analysis</h3>
              <p className="text-text-secondary">Get insights in seconds. Our Gemini-powered engine quickly extracts key findings from PDFs and images.</p>
            </Card>

            <Card className="text-center border-t-4 border-t-primary shadow-lg" hoverEffect>
              <div className="mx-auto bg-primary-light w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Secure & Private</h3>
              <p className="text-text-secondary">Your data is secured with JWT authentication and password hashing. Privacy is our top priority.</p>
            </Card>

            <Card className="text-center" hoverEffect>
              <div className="mx-auto bg-primary-light w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Easy to Understand</h3>
              <p className="text-text-secondary">We translate complex medical parameters into simple summaries and color-coded severity alerts.</p>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-surface py-12 border-t border-border-light text-center px-4">
        <div className="flex items-center justify-center mb-4">
          <Activity className="h-6 w-6 text-primary mr-2" />
          <span className="font-bold text-xl text-text-primary">
            MedAI<span className="text-primary">Analyzer</span>
          </span>
        </div>
        <p className="text-text-muted">© 2026 MedAI Analyzer. Built for the Dooper Internship Assignment.</p>
      </footer>
    </div>
  );
};

export default HomePage;
