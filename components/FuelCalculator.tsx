'use client';

import React, { useState } from 'react';
import { Leaf, Droplets, Zap, Info } from 'lucide-react';
import { clsx } from 'clsx';

export default function FuelCalculator() {
    const [plasticKg, setPlasticKg] = useState(5); // Default to 5kg

    // Metrics based on approximate waste-to-energy formulas:
    // 1 kg of non-recyclable plastic ≈ 0.8 to 1 liter of fuel oil.
    // 1 kg of plastic saved from incineration saves ≈ 2.3 kg of CO2.
    const fuelLiters = (plasticKg * 0.85).toFixed(1);
    const co2Saved = (plasticKg * 2.3).toFixed(1);

    return (
        <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Zap size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-black text-gray-900 leading-none mb-1">Plastic → Fuel</h3>
                    <p className="text-xs font-bold text-gray-400">See your real-world impact</p>
                </div>
            </div>

            <div className="mb-8">
                <div className="flex justify-between items-end mb-2">
                    <label className="text-sm font-black text-gray-700">Plastic Collected</label>
                    <span className="text-2xl font-black text-saffron">{plasticKg} <span className="text-sm text-gray-400">kg</span></span>
                </div>
                <input
                    type="range"
                    min="1"
                    max="100"
                    value={plasticKg}
                    onChange={(e) => setPlasticKg(Number(e.target.value))}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-saffron outline-none"
                    style={{
                        background: `linear-gradient(to right, #FF9933 0%, #FF9933 ${plasticKg}%, #e5e7eb ${plasticKg}%, #e5e7eb 100%)`
                    }}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 relative overflow-hidden group hover:border-blue-200 transition-colors">
                    <div className="absolute top-0 right-0 -m-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all" />
                    <div className="flex items-center gap-2 mb-2 text-blue-600">
                        <Droplets size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Fuel Generated</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">
                        {fuelLiters} <span className="text-sm text-gray-400 font-bold">Liters</span>
                    </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 relative overflow-hidden group hover:border-templegreen/30 transition-colors">
                    <div className="absolute top-0 right-0 -m-4 w-16 h-16 bg-templegreen/10 rounded-full blur-xl group-hover:bg-templegreen/20 transition-all" />
                    <div className="flex items-center gap-2 mb-2 text-templegreen">
                        <Leaf size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">CO₂ Saved</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">
                        {co2Saved} <span className="text-sm text-gray-400 font-bold">kg</span>
                    </div>
                </div>
            </div>

            <div className="mt-5 flex items-start gap-2 text-gray-400 bg-gray-50 p-3 rounded-xl border border-gray-100/50">
                <Info size={14} className="flex-shrink-0 mt-0.5 text-blue-400" />
                <p className="text-[10px] font-bold leading-relaxed">
                    Based on standard pyrolysis conversion rates. Turning non-recyclable plastics into liquid fuel drastically reduces landfill dependence and greenhouse emissions.
                </p>
            </div>
        </div>
    );
}
