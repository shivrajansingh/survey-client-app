import React from 'react';
import './Help.css';

const adminSections = [
    {
        title: 'Admin Dashboard',
        description: 'Sign in with an admin account to see headline metrics: total surveys, completed, incomplete and not-started surveys, overall attempted percentage, referral statistics and reward points. The Partners Reports button downloads a spreadsheet of partner survey users.',
    },
    {
        title: 'Schedule Survey',
        description: 'The Dashboard page lists every survey with its company, CEGG points, publish date and expiry date. Click a survey name to open its details, manage partner links, survey templates and email schedules. Use the date range filter and Export button to review or download the list.',
    },
    {
        title: 'Surveys',
        description: 'Create, update, filter and export surveys. A survey defines the survey link, client, company, country, points, user limits, publish and expiry dates, and the callback URLs used when a respondent completes, is screened out or is over quota.',
    },
    {
        title: 'Panelists',
        description: 'Browse all panelists and the queue lists: Registered Only, Basic Profile Only, Unsubscribe Requests, Delete Requests and Bounces. Use the filters (email, phone, city, state, gender, age, registration dates, surveys, SEC) to narrow the list. Open a panelist to view the profile and perform moderation actions.',
    },
    {
        title: 'Rewards, Redemptions and Referrals',
        description: 'Rewards shows points credited to panelists. Redemption Request lists payout requests that can be approved or rejected. Referrals lists invited friends and their status.',
    },
    {
        title: 'Newsletters, Samples and Messages',
        description: 'Newsletters are rich-text campaigns that can be sent on a schedule to panelist samples. Samples define reusable groups of panelists with their own qualification questions. Messages shows contact requests submitted from the panelist portal.',
    },
    {
        title: 'Master Settings',
        description: 'Configure redemption modes, countries, states, cities, partners, profile sections and questions, labels, marketing links and SEC questions. These values populate the dropdowns used throughout the application and the panelist profile.',
    },
];

const panelistSections = [
    {
        title: 'Panelist Dashboard',
        description: 'Sign in with a panelist account to see your survey activity summary, points and referral statistics.',
    },
    {
        title: 'My Surveys',
        description: 'Lists surveys assigned to you with their status, reward points, expiry date and a start link. Click a survey name to read its description and disclaimer.',
    },
    {
        title: 'My Profile',
        description: 'Shows your profile completion percentage. Open each profile section to answer qualification questions and save your responses, which improves the number of surveys you qualify for.',
    },
    {
        title: 'My Rewards, My Requests, My Referrals',
        description: 'Review reward points you have earned, request a redemption and see the status of your requests. Invite friends by sharing your referral link or by uploading a CSV file (columns: Name, Email, Mobile).',
    },
    {
        title: 'My Settings and Contact Us',
        description: 'My Settings lets you review your basic profile, subscribe or unsubscribe from panel emails, request permanent account deletion or change your password. Contact Us sends a message to the support team.',
    },
];

export class Help extends React.Component<any, any> {
    render() {
        return (
            <div>
                <div className="jumbotron bg-white p-3 border shadow-sm">
                    <h4 className="mb-3">Help &amp; User Guide</h4>
                    <p>
                        Survey Client App is a survey operations portal with two workspaces: an admin workspace for managing
                        surveys, panelists, rewards and master data, and a panelist workspace where members complete their
                        profile and take surveys.
                    </p>
                    <p className="mb-0">
                        <strong>Demo mode:</strong> when the app runs without a backend URL it uses bundled sample data. Sign in
                        on the login page with <code>admin@example.com</code> for the admin workspace or{' '}
                        <code>panelist@example.com</code> for the panelist workspace, using any password. Data you create or edit
                        is kept in memory for the current browser session only and is never sent anywhere.
                    </p>
                </div>

                <div className="jumbotron bg-white p-3 border shadow-sm">
                    <h5>Admin workspace</h5>
                    {adminSections.map((section) => (
                        <div key={section.title} className="mb-3">
                            <h6 className="mb-1">{section.title}</h6>
                            <p className="mb-0">{section.description}</p>
                        </div>
                    ))}
                </div>

                <div className="jumbotron bg-white p-3 border shadow-sm">
                    <h5>Panelist workspace</h5>
                    {panelistSections.map((section) => (
                        <div key={section.title} className="mb-3">
                            <h6 className="mb-1">{section.title}</h6>
                            <p className="mb-0">{section.description}</p>
                        </div>
                    ))}
                </div>

                <div className="jumbotron bg-white p-3 border shadow-sm">
                    <h5>Frequently asked questions</h5>
                    <p className="mb-2">
                        <strong>How do I connect a real backend?</strong> Set <code>VITE_DEMO_MODE=false</code> and{' '}
                        <code>VITE_API_BASE_URL</code> to your API origin in the environment configuration, then rebuild. The
                        frontend expects a REST API under <code>/api/v1</code> (see the README for the endpoint list).
                    </p>
                    <p className="mb-2">
                        <strong>Where are callback links sent?</strong> Callback and partner links are built from{' '}
                        <code>VITE_APP_BASE_URL</code> when set, otherwise from the current browser origin.
                    </p>
                    <p className="mb-0">
                        <strong>Why is my data reset after a reload?</strong> In demo mode, changes live in memory only. Demo
                        records are regenerated on every page load.
                    </p>
                </div>
            </div>
        );
    }
}
