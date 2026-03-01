'use client';

import React, { useEffect, useRef } from 'react';
import {
    Chart, CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

type Report = { wasteType: string; timestamp: any; points: number; confidence: number };

interface Props {
    reports?: Report[];
}

function getLast7Days() {
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toLocaleDateString('en-US', { weekday: 'short' });
    });
}

export function DashboardCharts({ reports = [] }: Props) {
    const days = getLast7Days();

    // Count reports per day (last 7)
    const dailyCounts = days.map((_, i) => {
        const target = new Date();
        target.setDate(target.getDate() - (6 - i));
        const dayStr = target.toDateString();
        return reports.filter(r => {
            const ts = r.timestamp?.toDate ? r.timestamp.toDate() : new Date();
            return ts.toDateString() === dayStr;
        }).length;
    });

    // Waste type breakdown
    const typeKeys = ['PLASTIC', 'ORGANIC', 'PAPER', 'METAL', 'MIXED'];
    const typeLabels = ['Plastic', 'Organic', 'Paper', 'Metal', 'Mixed'];
    const typeCounts = typeKeys.map(key => reports.filter(r => r.wasteType === key).length);

    const isEmpty = reports.length === 0;

    const lineData = {
        labels: days,
        datasets: [{
            label: 'Reports',
            data: isEmpty ? [3, 7, 5, 12, 8, 15, 10] : dailyCounts,
            fill: true,
            borderColor: '#FF9933',
            backgroundColor: 'rgba(255,153,51,0.08)',
            pointBackgroundColor: '#FF9933',
            pointRadius: 5,
            tension: 0.4,
        }]
    };

    const barData = {
        labels: typeLabels,
        datasets: [{
            label: 'Count',
            data: isEmpty ? [14, 8, 5, 3, 6] : typeCounts,
            backgroundColor: ['#FF9933', '#138808', '#3b82f6', '#6b7280', '#8b5cf6'],
            borderRadius: 10,
            borderSkipped: false,
        }]
    };

    const pieData = {
        labels: typeLabels,
        datasets: [{
            data: isEmpty ? [35, 20, 15, 10, 20] : typeCounts.map(v => v || 0),
            backgroundColor: ['#FF9933', '#138808', '#3b82f6', '#6b7280', '#8b5cf6'],
            borderWidth: 3,
            borderColor: '#fff',
        }]
    };

    const chartOptions: any = {
        responsive: true,
        plugins: { legend: { display: false }, tooltip: { callbacks: {} } },
        scales: { x: { grid: { display: false } }, y: { grid: { color: '#f0f0f0' }, beginAtZero: true } }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="font-black text-gray-900">Daily Reports</h3>
                        <p className="text-xs font-bold text-gray-400">Last 7 days</p>
                    </div>
                    {isEmpty && <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Sample data</span>}
                </div>
                <Line data={lineData} options={chartOptions} />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg">
                <div className="mb-6">
                    <h3 className="font-black text-gray-900">Waste Types</h3>
                    <p className="text-xs font-bold text-gray-400">Distribution</p>
                </div>
                <Pie data={pieData} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { weight: 'bold' as any, size: 10 }, boxWidth: 12, padding: 16 } } } }} />
            </div>

            <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-gray-100 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="font-black text-gray-900">Waste Type Breakdown</h3>
                        <p className="text-xs font-bold text-gray-400">Reports by category</p>
                    </div>
                </div>
                <Bar data={barData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
            </div>
        </div>
    );
}
