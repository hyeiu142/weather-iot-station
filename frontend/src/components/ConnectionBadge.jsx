// SPDX-License-Identifier: BSD-3-Clause
import React from 'react';

const STATUS_CONFIG = {
    connected: {
        dotClass: 'dot-connected',
        chipClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
        label: 'Connected',
    },
    connecting: {
        dotClass: 'dot-connecting',
        chipClass: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
        label: 'Connecting…',
    },
    disconnected: {
        dotClass: 'dot-disconnected',
        chipClass: 'border-red-500/30 bg-red-500/10 text-red-400',
        label: 'Disconnected',
    },
};

export default function ConnectionBadge({ status }) {
    const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.connecting;
    return (
        <span className={`status-chip ${cfg.chipClass}`}>
            <span className={`w-2 h-2 inline-block ${cfg.dotClass}`} />
            {cfg.label}
        </span>
    );
}
