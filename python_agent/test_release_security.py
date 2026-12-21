"""Public-release security regressions: no live credentials or network."""
import os
import unittest
from unittest.mock import patch, Mock
from .auth import get_current_user, verify_supabase_token, verify_automation_secret, HTTPException

class ReleaseSecurityTests(unittest.TestCase):
    def test_missing_auth_configuration_rejects_tokens(self):
        with patch.dict(os.environ, {}, clear=True):
            for token in ('demo-student-token','test-token','aaa.bbb.ccc'):
                with self.assertRaises(HTTPException):
                    get_current_user('Bearer '+token)

    def test_no_test_header_bypass(self):
        with patch.dict(os.environ, {'ENV':'test','TESTING':'1'}, clear=True):
            with self.assertRaises(HTTPException):
                get_current_user(None)

    def test_invalid_identity_role_rejected(self):
        with patch.dict(os.environ, {'SUPABASE_URL':'https://example.invalid','SUPABASE_ANON_KEY':'fake'}, clear=True), patch('httpx.get') as req:
            req.return_value = Mock(status_code=200)
            req.return_value.json.return_value = {'id':'test-id','role':'anon'}
            with self.assertRaises(HTTPException): verify_supabase_token('invalid')

    def test_global_job_requires_configured_secret(self):
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(HTTPException): verify_automation_secret('anything')
        with patch.dict(os.environ, {'AUTOMATION_SECRET_TOKEN':'x'*32}, clear=True):
            with self.assertRaises(HTTPException): verify_automation_secret('bad')
            self.assertTrue(verify_automation_secret('x'*32))

    def test_cloud_storage_disabled_in_tests_and_by_default(self):
        from .storage import build_store
        for config in ({"ENV":"test","UNIPILOT_ENABLE_EXPERIMENTAL_SUPABASE":"1"}, {}):
            with patch.dict(os.environ, {**config,"SUPABASE_URL":"https://example.invalid","SUPABASE_SERVICE_ROLE_KEY":"fake"}, clear=True):
                self.assertEqual(build_store().mode,"memory")

    def test_http_endpoints_fail_closed(self):
        from fastapi.testclient import TestClient
        from .main import app
        with patch.dict(os.environ, {'ENV':'test','TESTING':'1'}, clear=True):
            client = TestClient(app)
            self.assertEqual(client.get('/api/tasks',headers={'X-Test-User-Id':'fake'}).status_code,401)
            self.assertEqual(client.post('/api/notifications/check-deadlines').status_code,401)
            self.assertEqual(client.post('/api/extract-document',json={'document_text':'example text only'}).status_code,401)
            self.assertEqual(client.post('/api/reminders',json=[]).status_code,401)

if __name__ == '__main__': unittest.main()
