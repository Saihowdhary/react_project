import { useEffect, useState } from 'react';
import './As400Menu.css';
import PtmEntries from './PtmEntries.jsx';

const LEFT_OPTIONS = [
    { opt: 'PTM', desc: 'PTM ENTRY INQUIRY - LIVE', active: true },
    { opt: 'MAIL', desc: 'ASHLEY EMAIL MENU', active: true },
    { opt: 'MNT3', desc: 'USER OPTION FILE MAINT' },
    { opt: 'MNT6', desc: 'OPTION USAGE MENU' },
    { opt: 'QPGM', desc: 'START PGM DEVELOPMENT MGR' },
    { opt: 'TOOL', desc: 'DEVELOPER TOOL MENU', active: true },
    { opt: '0031', desc: 'EZVIEW', active: true },
    { opt: '0078', desc: 'CONTROL VALUE LIST MAINTENANCE', active: true },
    { opt: '0214', desc: 'MAINTAIN APPHELP' },
    { opt: '0239', desc: 'HARRIS-DATA COLLECT MENU-LIVE', active: true },
    { opt: '0246', desc: 'SICK LEAVE CONTROL MAINTENANCE' },
    { opt: '0275', desc: 'ASSEMBLY LINE SET UP' },
    { opt: '0289', desc: 'ASHLEY KIT TRACKING MENU' },
    { opt: '0317', desc: 'LOG KIT STAGING/LOADING' },
    { opt: '0329', desc: 'INQ - VARIOUS DATA COLLECTION' },
];

const RIGHT_OPTIONS = [
    { opt: '0343', desc: 'T&A-LABOR ENTRY MLTPL ORD-LIVE' },
    { opt: '0527', desc: 'MNT LUNCHES PRIOR TO CLOCK OFF' },
    { opt: '0714', desc: 'MAINTAIN VALUES IN CTLVALLST' },
    { opt: '0720', desc: 'HR INTERFACE FROM PC TO AS400' },
    { opt: '0871', desc: 'RETAIL SALES COMM LOAD/MAINT' },
    { opt: '0872', desc: 'RETAIL SALES COMM - MONTHLY' },
    { opt: '0875', desc: 'RETAIL REVENUE REPORTING' },
    { opt: '1081', desc: 'REMOTE HOURLY CLOCK IN/OUT' },
    { opt: '1343', desc: 'DCS NEW LABOR ENTRY' },
    { opt: '1511', desc: 'INQ-WORK CENTER RATE SHEET' },
    { opt: '1537', desc: 'DISPLAYS ULTIPRO SYNC ERRORS' },
    { opt: '1589', desc: 'TABLE DICTIONARY MAINTENANCE' },
];

const ALL_OPTIONS = [...LEFT_OPTIONS, ...RIGHT_OPTIONS];

function As400Menu({ user, onSignOff }) {
    const [optionInput, setOptionInput] = useState('');
    const [screen, setScreen] = useState('menu');
    const [errorMessage, setErrorMessage] = useState('');
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'F3') {
                e.preventDefault();
                if (screen === 'menu') {
                    onSignOff();
                } else {
                    setScreen('menu');
                    setOptionInput('');
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [screen, onSignOff]);

    const handleOptionSubmit = (e) => {
        e.preventDefault();
        const code = optionInput.trim().toUpperCase();
        const match = ALL_OPTIONS.find((o) => o.opt === code);

        if (!match) {
            setErrorMessage(`Option ${code || ''} not found.`);
            return;
        }

        if (!match.active) {
            setErrorMessage(`Option ${code} is not yet available on the web.`);
            return;
        }

        setErrorMessage('');
        setScreen(code);
    };

    if (screen !== 'menu') {
        return (
            <SubScreen code={screen} onBack={() => { setScreen('menu'); setOptionInput(''); }} />
        );
    }

    return (
        <div className="as400-screen">
            <div className="as400-topbar">DP392FFM-FMT02</div>
            <div className="as400-header">
                <h1>ASHLEY FURNITURE COMPANIES</h1>
                <div className="as400-timestamp">{now.toLocaleDateString()} {now.toLocaleTimeString()}</div>
            </div>
            <div className="as400-subheader">MENU FOR {user.name.toUpperCase()}</div>

            <div className="as400-columns">
                <MenuColumn options={LEFT_OPTIONS} />
                <MenuColumn options={RIGHT_OPTIONS} />
            </div>

            <form className="as400-option-row" onSubmit={handleOptionSubmit}>
                <label htmlFor="menuOption">Menu Option:</label>
                <input
                    id="menuOption"
                    autoFocus
                    value={optionInput}
                    onChange={(e) => setOptionInput(e.target.value)}
                />
                <span className="as400-key-exit">Key EXIT to end</span>
            </form>

            {errorMessage && <p className="as400-error">{errorMessage}</p>}

            <div className="as400-footer">F3=END</div>
        </div>
    );
}

function MenuColumn({ options }) {
    return (
        <table className="as400-table">
            <thead>
                <tr><th>Opt</th><th>Description</th></tr>
            </thead>
            <tbody>
                {options.map((o) => (
                    <tr key={o.opt}>
                        <td>{o.opt}</td>
                        <td>{o.desc}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function SubScreen({ code, onBack }) {
    const match = ALL_OPTIONS.find((o) => o.opt === code);

    if (code === 'PTM') {
        return (
            <div className="as400-screen">
                <PtmEntries />
                <button className="as400-back-button" onClick={onBack}>F3 = Back to Menu</button>
            </div>
        );
    }

    return (
        <div className="as400-screen">
            <div className="as400-topbar">DP392FFM-FMT02</div>
            <div className="as400-header">
                <h1>{match ? match.desc : code}</h1>
            </div>
            <p className="as400-placeholder">
                This is a placeholder screen for option {code}. Functionality coming soon.
            </p>
            <button className="as400-back-button" onClick={onBack}>F3 = Back to Menu</button>
        </div>
    );
}

export default As400Menu;
