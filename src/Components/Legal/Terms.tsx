import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import {
    AppBar,
    Toolbar,
    Typography,
    Container,
    Paper,
} from '@material-ui/core';

import { Assets } from 'enums';

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
    },
    appBar: {
        marginBottom: theme.spacing(3),
    },
    content: {
        padding: theme.spacing(3),
        textAlign: 'left',
    },
    paper: {
        padding: theme.spacing(2),
        display: 'flex',
        overflow: 'auto',
        flexDirection: 'column',
        alignItems: 'center',
    },
    logo: {
        width: '100%',
        maxWidth: '320px',
        marginBottom: theme.spacing(2),
    },
    body: {
        color: '#000000',
        fontFamily: 'Times New Roman, serif',
        fontSize: 'large',
        lineHeight: 1.6,
    },
    sectionTitle: {
        color: '#000000',
        fontFamily: 'Times New Roman, serif',
        fontSize: 'xx-large',
        fontWeight: 'bold',
        textDecoration: 'underline',
    },
    subTitle: {
        color: '#000000',
        fontFamily: 'Times New Roman, serif',
        fontSize: 'large',
        fontWeight: 'bold',
    },
}));

function Terms() {
    const classes = useStyles();

    return (
        <div className={classes.root}>
            <AppBar position="static" className={classes.appBar}>
                <Toolbar>
                    <Typography variant="h6">Terms</Typography>
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" className={classes.content}>
                <Paper className={classes.paper}>
                    <img alt="Survey Client App logo" src={Assets.Logo2} className={classes.logo} />
                    <Typography variant="h4" gutterBottom>
                        Terms and Conditions
                    </Typography>

                    <div className={classes.body}>
                        <p className={classes.sectionTitle}>Who we are</p>
                        <p>
                            Survey Client App is an online survey panel where consumers share their opinions through surveys
                            launched by brand owners and research teams. Over the years, valuable consumer opinions have helped
                            shape business decisions. As a member of the Survey Client App panel you get:
                        </p>
                        <ol>
                            <li>An opportunity to influence the products and services you use.</li>
                            <li>Reward points for every survey you complete.</li>
                        </ol>

                        <p className={classes.sectionTitle}>Our Commitment</p>
                        <p>
                            At Survey Client App, one of our main priorities is the privacy of our visitors. Your response data is
                            stored on a secured server that allows only the panel team to invite panelists who match specific
                            criteria to participate in surveys. All responses are reported in aggregate, which means that individual
                            responses are not linked to personally identifiable information. The information you provide will never
                            be used for advertising or selling purposes. You are not responsible for buying any product or service
                            at any time, nor will any company solicit you as a result of joining the panel.
                        </p>
                        <p>
                            We respect your privacy and are committed to protecting your personal data. This notice describes how we
                            collect, use, share and secure personal data you provide on our panel and when you become a member and
                            participate in surveys that we conduct for, and on behalf of, our clients. It also explains your privacy
                            rights and how applicable laws may protect you.
                        </p>
                        <p>
                            This Privacy Policy applies only to our online activities and is valid for visitors to our website with
                            regards to the information that they share and/or collect on Survey Client App. This policy is not
                            applicable to any information collected offline or via channels other than this website.
                        </p>

                        <p className={classes.sectionTitle}>Your Commitments and Association with Survey Client App</p>
                        <p>
                            By becoming our panelist, you expressly represent that:
                        </p>
                        <ol>
                            <li>You are at least 18 years of age and are voluntarily entering into this agreement.</li>
                            <li>All the data you provide to Survey Client App is accurate and true.</li>
                            <li>Neither you nor any of your family members is an employee of Survey Client App.</li>
                            <li>
                                You shall keep confidential and not disclose to any third parties the contents and any information
                                associated with any surveys, except as required by law.
                            </li>
                        </ol>
                        <p>
                            By taking part in a market research study, you are contributing your responses to a pool of information
                            from which aggregated insights are derived. These insights are used across a wide range of organizations
                            to set pricing, advertising, merchandising, and other key business decisions.
                        </p>

                        <p className={classes.sectionTitle}>What personal data do we collect about you?</p>
                        <p>
                            <strong>Personal data</strong> means any information about an individual from which that person can be
                            identified. It does not include data where the identity has been removed (anonymous data). We may
                            collect, store and transfer different kinds of personal data about you, grouped as follows:
                        </p>
                        <ol>
                            <li>
                                <strong>Identity data</strong> &ndash; name (including first, last, maiden and married names), date
                                of birth, marital status, gender, panelist id and username.
                            </li>
                            <li>
                                <strong>Contact data</strong> &ndash; postal address, email address and telephone number.
                            </li>
                            <li>
                                <strong>Special categories of personal data</strong> &ndash; ethnic/racial origin, health, genetics,
                                political opinion, religion, sexual orientation (only where you choose to provide it).
                            </li>
                            <li>
                                <strong>Demographic/Profile data</strong> &ndash; interests, preferences, feedback and survey responses,
                                including age, marital status, gender, household size, income, education and employment status.
                            </li>
                            <li>
                                <strong>Technical data</strong> &ndash; internet protocol (IP) addresses, login data, browser type and
                                version, time zone setting and location, browser plug-in types and versions, operating system and
                                platform.
                            </li>
                        </ol>

                        <p className={classes.sectionTitle}>How we use your information</p>
                        <p>We use the information we collect in various ways, including to:</p>
                        <ul>
                            <li>Send you surveys on the basis of your profile and interests.</li>
                            <li>Develop new products, services, features, and functionality on the basis of survey responses.</li>
                            <li>
                                Communicate with you, including for customer service, to provide updates and other information
                                relating to the website, and for marketing and promotional purposes.
                            </li>
                            <li>Credit reward points for successful completion of surveys.</li>
                            <li>Find and prevent fraud.</li>
                        </ul>

                        <p className={classes.sectionTitle}>Use of Digital Fingerprinting</p>
                        <p>
                            We may use digital fingerprint technology to gather statistics about your computer, hardware and
                            software, for example your IP address, display settings, browser type and operating system. The
                            information collected and the digital fingerprint created are not tied to your personal information and
                            are stored on secured servers. They are used only to prevent fraud and duplicate survey completions.
                        </p>

                        <p className={classes.sectionTitle}>Your Choices and Legal Rights</p>
                        <p>
                            Participation in our research studies is voluntary. You may withdraw from a study or survey at any
                            time. Your privacy rights include:
                        </p>
                        <ol>
                            <li>The right to request access to the personal data we hold about you.</li>
                            <li>The right to request that certain data about you be erased (where applicable).</li>
                            <li>The right to request restriction of processing of your personal data.</li>
                            <li>The right to data portability for data you have provided.</li>
                            <li>The right to rectification of inaccurate or incomplete data.</li>
                            <li>The right to object to processing of your personal data in certain circumstances.</li>
                        </ol>

                        <p className={classes.sectionTitle}>Children&apos;s Information</p>
                        <p>
                            Another part of our priority is adding protection for children while using the internet. Survey Client
                            App does not knowingly collect any personally identifiable information from children under the age of 18.
                            If you think that your child provided this kind of information on our website, please contact us
                            immediately and we will do our best to promptly remove such information from our records.
                        </p>

                        <p className={classes.sectionTitle}>Changes to Our Privacy Policy</p>
                        <p>
                            We keep our privacy policy under regular review and update it on our website at regular intervals. We
                            will also inform you of any changes via email or when you log in after any change.
                        </p>

                        <p className={classes.sectionTitle}>Contact</p>
                        <p>
                            If you have additional questions or require more information about our Terms or Privacy Policy, contact
                            us at <a href="mailto:support@example.com">support@example.com</a> or +1 555 0100, 123 Example Street,
                            Sample City.
                        </p>
                        <p>
                            <em>
                                This is placeholder legal text for the demo application. Replace it with your own reviewed terms
                                before going live.
                            </em>
                        </p>
                    </div>
                </Paper>
            </Container>
        </div>
    );
}

export default Terms;
