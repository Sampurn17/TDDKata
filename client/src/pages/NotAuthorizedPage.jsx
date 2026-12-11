import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function NotAuthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl font-bold text-[#0F172A] dark:text-white mb-2">403</h1>
      <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">Access denied</p>
      <Link to="/">
        <Button variant="primary">Go home</Button>
      </Link>
    </div>
  );
}
