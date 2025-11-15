
import React from 'react';
import type { User } from '../types';
import { PlaneIcon, LogoutIcon, UserIcon, BellIcon, SunIcon, MoonIcon } from './icons';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, theme, toggleTheme }) => {
  return (
    <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-md p-4 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <PlaneIcon className="w-8 h-8 text-primary-500" />
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">
          Fly High Airlines
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <div className="hidden md:flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span className="text-gray-700 dark:text-gray-200 font-medium">{user.fullName}</span>
          </div>
        )}
        <button className="relative text-gray-600 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
            <BellIcon className="w-6 h-6" />
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>
        </button>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'dark' ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
        </button>
        {user && (
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors shadow"
          >
            <LogoutIcon className="w-5 h-5" />
            <span className="hidden md:inline">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;