import React, { useState } from 'react';
import { Container, Box, Typography, Card, CardContent, TextField, Switch, Button, Stack, Divider, MenuItem, Tabs, Tab } from '@mui/material';
import { Settings, Email, Security, Notifications, CloudDownload, IntegrationInstructions } from '@mui/icons-material';

const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>System Settings</Typography>
        <Typography variant="body1" color="text.secondary">Configure system-wide settings and preferences</Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab icon={<Settings />} label="General" iconPosition="start" />
          <Tab icon={<Email />} label="Email" iconPosition="start" />
          <Tab icon={<Security />} label="Security" iconPosition="start" />
          <Tab icon={<Notifications />} label="Notifications" iconPosition="start" />
          <Tab icon={<IntegrationInstructions />} label="Integrations" iconPosition="start" />
          <Tab icon={<CloudDownload />} label="Backup" iconPosition="start" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Stack spacing={3}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={3}>System Information</Typography>
              <Stack spacing={3}>
                <TextField label="System Name" defaultValue="Artifact Comparator" fullWidth />
                <TextField label="System Version" defaultValue="1.0.0" fullWidth disabled />
                <TextField select label="Deployment Mode" defaultValue="hosted" fullWidth>
                  <MenuItem value="local">Local</MenuItem>
                  <MenuItem value="hosted">Hosted</MenuItem>
                </TextField>
                <TextField select label="Time Zone" defaultValue="utc" fullWidth>
                  <MenuItem value="utc">UTC</MenuItem>
                  <MenuItem value="est">Eastern Time</MenuItem>
                  <MenuItem value="pst">Pacific Time</MenuItem>
                </TextField>
                <Box sx={{ p: 2, bgcolor: 'warning.50', border: 1, borderColor: 'warning.light', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" fontWeight={600}>Maintenance Mode</Typography>
                      <Typography variant="body2" color="text.secondary">Temporarily disable user access</Typography>
                    </Box>
                    <Switch checked={maintenanceMode} onChange={(e) => setMaintenanceMode(e.target.checked)} />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={3}>Study Defaults</Typography>
              <Stack spacing={3}>
                <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" fontWeight={600}>Blinded Evaluation by Default</Typography>
                      <Typography variant="body2" color="text.secondary">Hide artifact authorship in new studies</Typography>
                    </Box>
                    <Switch />
                  </Stack>
                </Box>
                <TextField label="Default Study Duration (days)" type="number" defaultValue="60" fullWidth />
                <TextField select label="Minimum Required Skill Level" defaultValue="intermediate" fullWidth>
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                  <MenuItem value="expert">Expert</MenuItem>
                </TextField>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      )}

      {activeTab === 1 && (
        <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" mb={3}>Email Configuration</Typography>
            <Stack spacing={3}>
              <Box sx={{ p: 2, bgcolor: 'primary.50', border: 1, borderColor: 'primary.light', borderRadius: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body1" fontWeight={600}>Email Service</Typography>
                    <Typography variant="body2" color="text.secondary">Enable or disable email functionality</Typography>
                  </Box>
                  <Switch checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} />
                </Stack>
              </Box>
              {emailEnabled && (
                <>
                  <TextField label="SMTP Host" placeholder="smtp.gmail.com" fullWidth />
                  <TextField label="SMTP Port" type="number" placeholder="587" fullWidth />
                  <TextField label="Email Address" type="email" placeholder="noreply@artifactcomparator.com" fullWidth />
                  <TextField label="SMTP Username" placeholder="username" fullWidth />
                  <TextField label="SMTP Password" type="password" placeholder="••••••••" fullWidth />
                  <Stack direction="row" spacing={2}>
                    <Button variant="outlined">Test Connection</Button>
                    <Button variant="contained">Save Email Settings</Button>
                  </Stack>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      {activeTab === 2 && (
        <Stack spacing={3}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={3}>Authentication Settings</Typography>
              <Stack spacing={3}>
                <TextField label="Password Minimum Length" type="number" defaultValue="8" fullWidth />
                <TextField label="Session Timeout (minutes)" type="number" defaultValue="60" fullWidth />
                <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" fontWeight={600}>Require Email Verification</Typography>
                      <Typography variant="body2" color="text.secondary">Users must verify email before accessing</Typography>
                    </Box>
                    <Switch defaultChecked />
                  </Stack>
                </Box>
                <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" fontWeight={600}>Two-Factor Authentication</Typography>
                      <Typography variant="body2" color="text.secondary">Require 2FA for admin accounts</Typography>
                    </Box>
                    <Switch />
                  </Stack>
                </Box>
                <Button variant="contained">Save Security Settings</Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      )}

      {activeTab === 3 && (
        <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" mb={3}>Notification Preferences</Typography>
            <Stack spacing={2}>
              <Box sx={{ p: 2, bgcolor: 'primary.50', border: 1, borderColor: 'primary.light', borderRadius: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body1" fontWeight={600}>In-App Notifications</Typography>
                    <Typography variant="body2" color="text.secondary">Enable notification system</Typography>
                  </Box>
                  <Switch checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} />
                </Stack>
              </Box>
              {notificationsEnabled && (
                <>
                  {['Task Assignments', 'Deadline Reminders', 'Study Invitations', 'Researcher Request Alerts', 'Flagged Evaluation Alerts'].map((item) => (
                    <Box key={item} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2">{item}</Typography>
                        <Switch defaultChecked />
                      </Stack>
                    </Box>
                  ))}
                </>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      {activeTab === 4 && (
        <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" mb={3}>LLM Integration</Typography>
            <Stack spacing={3}>
              <TextField select label="LLM Provider" defaultValue="openai" fullWidth>
                <MenuItem value="openai">OpenAI</MenuItem>
                <MenuItem value="anthropic">Anthropic</MenuItem>
                <MenuItem value="google">Google AI</MenuItem>
                <MenuItem value="custom">Custom API</MenuItem>
              </TextField>
              <TextField label="API Key" type="password" placeholder="Enter API key..." fullWidth />
              <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body1" fontWeight={600}>Enable AI Artifact Generation</Typography>
                    <Typography variant="body2" color="text.secondary">Allow researchers to generate artifacts using AI</Typography>
                  </Box>
                  <Switch defaultChecked />
                </Stack>
              </Box>
              <Button variant="contained">Save Integration Settings</Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      {activeTab === 5 && (
        <Stack spacing={3}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={3}>Backup Configuration</Typography>
              <Stack spacing={3}>
                <Box sx={{ p: 2, bgcolor: 'primary.50', border: 1, borderColor: 'primary.light', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" fontWeight={600}>Automatic Backups</Typography>
                      <Typography variant="body2" color="text.secondary">Enable scheduled automatic backups</Typography>
                    </Box>
                    <Switch checked={autoBackup} onChange={(e) => setAutoBackup(e.target.checked)} />
                  </Stack>
                </Box>
                {autoBackup && (
                  <>
                    <TextField select label="Backup Frequency" defaultValue="daily" fullWidth>
                      <MenuItem value="hourly">Hourly</MenuItem>
                      <MenuItem value="daily">Daily</MenuItem>
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                    </TextField>
                    <TextField label="Backup Retention (days)" type="number" defaultValue="30" fullWidth />
                    <TextField label="Backup Location" placeholder="/backups" fullWidth />
                  </>
                )}
                <Divider />
                <Box>
                  <Typography variant="body1" fontWeight={600} mb={1}>Manual Backup</Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>Create an immediate backup of all system data</Typography>
                  <Button variant="outlined" startIcon={<CloudDownload />}>Create Backup Now</Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Container>
  );
};

export default SystemSettings;
