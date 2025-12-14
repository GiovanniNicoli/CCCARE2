import React from 'react';
import { Statistics } from '../types';

interface StatisticsModalProps {
    isOpen: boolean;
    onClose: () => void;
    stats: Statistics | null;
    onExportStats: () => void;
    onExportStatsCsv: () => void;
    onExportStylesCsv: () => void;
}

const StatCard = ({ title, value, description }: { title: string, value: string, description: string }) => (
    <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
        <h4 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">{title}</h4>
        <p className="text-3xl font-bold text-white my-1">{value}</p>
        <p className="text-xs text-slate-400">{description}</p>
    </div>
);

const StyleBar = ({ label, percentage }: { label: string, percentage: number }) => (
    <div className="w-full">
        <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-slate-300">{label}</span>
            <span className="text-sm font-medium text-slate-300">{percentage.toFixed(2).replace('.', ',')}%</span>
        </div>
        <div className="w-full bg-slate-600 rounded-full h-2.5">
            <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-2.5 rounded-full shadow-sm" style={{ width: `${percentage}%` }}></div>
        </div>
    </div>
);

const StatisticsModal: React.FC<StatisticsModalProps> = ({ isOpen, onClose, stats, onExportStats, onExportStatsCsv, onExportStylesCsv }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                <header className="p-6 border-