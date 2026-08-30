import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Truck } from 'lucide-react';

export default function Login() {
  const { login, currentUser } = useAuth();

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-blue-100 rounded-full text-blue-600">
            <Truck className="w-10 h-10" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">TransitOps</h1>
        <p className="text-slate-500 mb-8">Smart Transport Operations Platform</p>
        
        <button 
          onClick={login}
          className="w-full flex items-center justify-center space-x-3 bg-white border border-slate-200 text-slate-700 py-3 px-4 rounded-xl hover:bg-slate-50 transition shadow-sm font-medium"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google logo" />
          <span>Sign in with Google</span>
        </button>

        <p className="mt-8 text-xs text-slate-400">
           By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
