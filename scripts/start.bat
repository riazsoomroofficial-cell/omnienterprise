@echo off
echo Starting OmniEnterprise...
cd /d C:\Projects\omni-enterprise\packages\server
set DB_PASSWORD=OmniDev2026!Local
node dist/src/index.js
pause