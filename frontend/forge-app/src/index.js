import Resolver from '@forge/resolver';
import api from '@forge/api';

const resolver = new Resolver();

function toPlainText(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(toPlainText).join(' ');
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text;
    return toPlainText(value.content || value.children || []);
  }
  return String(value);
}

function inferCategory(issue) {
  const labels = (issue.fields?.labels || []).map((value) => String(value).toLowerCase()).join(' ');
  const text = [issue.fields?.summary, toPlainText(issue.fields?.description), labels].join(' ').toLowerCase();
  const rules = [
    ['database', ['database','sql','query','deadlock','postgres','mysql']],
    ['identity', ['password','login','lockout','identity','account','permission','access']],
    ['application', ['application','api','latency','crash','http 500','performance']],
    ['network', ['network','dns','vpn','packet loss','connectivity','routing']],
    ['email', ['email','mailbox','smtp','messaging','delivery']],
    ['infrastructure', ['cpu','memory','disk','storage','server','capacity']],
    ['security', ['suspicious','security','mfa','breach','unauthorized','sign-in']],
    ['root-cause', ['recurring','repeat','repeated','root cause','problem record']],
    ['provisioning', ['onboarding','provision','new employee','license','equipment']]
  ];
  for (const [slug, words] of rules) if (words.some((word) => text.includes(word))) return slug;
  return 'unclassified';
}

resolver.define('listJsmIssues', async ({ payload }) => {
  const projectKey = String(payload?.projectKey || '').trim().toUpperCase();
  const jql = projectKey ? 'project = "' + projectKey.replace(/"/g, '') + '" ORDER BY created DESC' : 'ORDER BY created DESC';
  const url = '/rest/api/3/search/jql?jql=' + encodeURIComponent(jql) +
    '&maxResults=100&fields=summary,description,status,priority,issuetype,created,reporter,assignee,labels,project';
  const response = await api.asUser().requestJira(url);
  if (!response.ok) {
    const detail = await response.text();
    return { ok: false, message: 'Jira search failed (' + response.status + '): ' + detail.slice(0, 500), issues: [] };
  }
  const body = await response.json();
  const categoryLabels = { database: 'Database', identity: 'Identity & Access', application: 'Application Performance', network: 'Network Connectivity', email: 'Email & Messaging', infrastructure: 'Infrastructure Capacity', security: 'Security', 'root-cause': 'Recurring Incidents & Root Cause', provisioning: 'Employee Onboarding & IT Provisioning' };
  const issues = (body.issues || []).map((issue) => {
    const categorySlug = inferCategory(issue);
    return {
    issue_key: issue.key,
    summary: issue.fields?.summary || '(No summary)',
    description: toPlainText(issue.fields?.description),
    status: issue.fields?.status?.name || 'Unknown',
    priority: issue.fields?.priority?.name || 'Unprioritized',
    issue_type: issue.fields?.issuetype?.name || 'Issue',
    project_key: issue.fields?.project?.key || projectKey || '',
    created: issue.fields?.created || null,
    reporter: issue.fields?.reporter?.displayName || 'Unknown',
    category_slug: categorySlug,
    category: categoryLabels[categorySlug] || 'Unclassified',
    source: 'jira'
  }; });
  return { ok: true, count: issues.length, issues, projectKey: projectKey || null };
});

export const handler = resolver.getDefinitions();
