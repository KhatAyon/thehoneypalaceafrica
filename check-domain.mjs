import fs from 'fs';
import { Resend } from 'resend';

// Load env vars manually
const envContent = fs.readFileSync('.env.local', 'utf8');
const envMap = {};
envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
        envMap[match[1].trim()] = match[2].trim();
    }
});

const resend = new Resend(envMap['RESEND_API_KEY']);

async function checkDomains() {
    console.log("Fetching all domains from Resend...");
    try {
        const listResponse = await resend.domains.list();
        console.log("Domains Found:");
        console.log(JSON.stringify(listResponse, null, 2));

        if (listResponse.data && listResponse.data.data) {
            for (const domain of listResponse.data.data) {
                if (domain.name === 'thehoneypalaceafrica.com' || domain.name === 'contact.thehoneypalaceafrica.com') {
                    console.log(`\nFound target domain: ${domain.name} (Status: ${domain.status})`);
                    
                    if (domain.status !== 'verified') {
                        console.log(`Attempting to force verification for ${domain.name} (ID: ${domain.id})...`);
                        const verifyResponse = await resend.domains.verify(domain.id);
                        console.log("Verification Trigger Response:");
                        console.log(JSON.stringify(verifyResponse, null, 2));
                        
                        console.log("\nPlease wait a few seconds, the verification check is now queued on Resend's servers.");
                    } else {
                        console.log(`Domain ${domain.name} is ALREADY VERIFIED!`);
                    }
                }
            }
        }
    } catch (e) {
        console.error("Error:", e);
    }
}

checkDomains();
