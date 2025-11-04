#!/usr/bin/env python3
"""
Faculty Submission Portal Backend API Tests
Tests all backend endpoints for authentication, submissions, and file upload
"""

import requests
import json
import os
import tempfile
from pathlib import Path

# Get base URL from environment
BASE_URL = "https://submit-hub-2.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

class FacultyPortalTester:
    def __init__(self):
        self.session = requests.Session()
        self.faculty_session = requests.Session()
        self.admin_session = requests.Session()
        self.test_submission_id = None
        
    def test_seed_users(self):
        """Test seeding demo users"""
        print("\n=== Testing User Seeding ===")
        try:
            response = self.session.post(f"{API_BASE}/seed")
            print(f"Seed users response: {response.status_code}")
            if response.status_code in [200, 201]:
                data = response.json()
                print(f"✅ Seed users successful: {data.get('message', 'Success')}")
                return True
            else:
                print(f"❌ Seed users failed: {response.text}")
                return False
        except Exception as e:
            print(f"❌ Seed users error: {str(e)}")
            return False

    def test_faculty_authentication(self):
        """Test faculty authentication with CLGG123"""
        print("\n=== Testing Faculty Authentication ===")
        try:
            # Test NextAuth credentials endpoint
            auth_data = {
                "facultyId": "CLGG123",
                "password": "password123",
                "redirect": "false",
                "json": "true"
            }
            
            response = self.faculty_session.post(
                f"{API_BASE}/auth/callback/credentials",
                data=auth_data,
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )
            
            print(f"Faculty auth response: {response.status_code}")
            print(f"Faculty auth headers: {dict(response.headers)}")
            
            if response.status_code == 200:
                print("✅ Faculty authentication successful")
                return True
            else:
                print(f"❌ Faculty authentication failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Faculty authentication error: {str(e)}")
            return False

    def test_admin_authentication(self):
        """Test admin authentication with ADMIN001"""
        print("\n=== Testing Admin Authentication ===")
        try:
            auth_data = {
                "facultyId": "ADMIN001", 
                "password": "admin123",
                "redirect": "false",
                "json": "true"
            }
            
            response = self.admin_session.post(
                f"{API_BASE}/auth/callback/credentials",
                data=auth_data,
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )
            
            print(f"Admin auth response: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ Admin authentication successful")
                return True
            else:
                print(f"❌ Admin authentication failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Admin authentication error: {str(e)}")
            return False

    def test_create_submission(self):
        """Test creating a new submission as faculty"""
        print("\n=== Testing Create Submission ===")
        try:
            submission_data = {
                "title": "Research Paper on AI Applications",
                "paperType": "Research Paper",
                "abstract": "This paper explores the applications of artificial intelligence in modern education systems.",
                "upiBankDetail": "faculty@upi",
                "files": {
                    "manuscript": "/uploads/CLGG123/test_manuscript.pdf",
                    "supplementary": "/uploads/CLGG123/test_supplementary.pdf"
                }
            }
            
            response = self.faculty_session.post(
                f"{API_BASE}/submissions",
                json=submission_data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"Create submission response: {response.status_code}")
            
            if response.status_code == 201:
                data = response.json()
                self.test_submission_id = data.get('submission', {}).get('id')
                print(f"✅ Submission created successfully. ID: {self.test_submission_id}")
                return True
            else:
                print(f"❌ Create submission failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Create submission error: {str(e)}")
            return False

    def test_get_faculty_submissions(self):
        """Test getting submissions as faculty user"""
        print("\n=== Testing Get Faculty Submissions ===")
        try:
            response = self.faculty_session.get(f"{API_BASE}/submissions")
            
            print(f"Get faculty submissions response: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                submissions = data.get('submissions', [])
                print(f"✅ Faculty submissions retrieved: {len(submissions)} submissions")
                
                # Verify faculty can only see their own submissions
                for submission in submissions:
                    if submission.get('facultyId') != 'CLGG123':
                        print(f"❌ Faculty seeing other's submission: {submission.get('facultyId')}")
                        return False
                        
                return True
            else:
                print(f"❌ Get faculty submissions failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Get faculty submissions error: {str(e)}")
            return False

    def test_get_single_submission(self):
        """Test getting a single submission by ID"""
        print("\n=== Testing Get Single Submission ===")
        if not self.test_submission_id:
            print("❌ No test submission ID available")
            return False
            
        try:
            response = self.faculty_session.get(f"{API_BASE}/submissions/{self.test_submission_id}")
            
            print(f"Get single submission response: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                submission = data.get('submission', {})
                print(f"✅ Single submission retrieved: {submission.get('title', 'No title')}")
                return True
            else:
                print(f"❌ Get single submission failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Get single submission error: {str(e)}")
            return False

    def test_file_upload(self):
        """Test file upload functionality"""
        print("\n=== Testing File Upload ===")
        try:
            # Create a temporary PDF file for testing
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_file:
                temp_file.write(b'%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n')
                temp_file_path = temp_file.name
            
            try:
                with open(temp_file_path, 'rb') as f:
                    files = {
                        'file': ('test_document.pdf', f, 'application/pdf'),
                        'fileType': (None, 'manuscript')
                    }
                    
                    response = self.faculty_session.post(
                        f"{API_BASE}/upload",
                        files=files
                    )
                
                print(f"File upload response: {response.status_code}")
                
                if response.status_code == 201:
                    data = response.json()
                    file_url = data.get('fileUrl', '')
                    print(f"✅ File uploaded successfully: {file_url}")
                    return True
                else:
                    print(f"❌ File upload failed: {response.text}")
                    return False
                    
            finally:
                # Clean up temp file
                os.unlink(temp_file_path)
                
        except Exception as e:
            print(f"❌ File upload error: {str(e)}")
            return False

    def test_admin_get_all_submissions(self):
        """Test admin getting all submissions"""
        print("\n=== Testing Admin Get All Submissions ===")
        try:
            response = self.admin_session.get(f"{API_BASE}/submissions")
            
            print(f"Admin get all submissions response: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                submissions = data.get('submissions', [])
                print(f"✅ Admin retrieved all submissions: {len(submissions)} submissions")
                return True
            else:
                print(f"❌ Admin get all submissions failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Admin get all submissions error: {str(e)}")
            return False

    def test_admin_update_submission(self):
        """Test admin updating submission status"""
        print("\n=== Testing Admin Update Submission ===")
        if not self.test_submission_id:
            print("❌ No test submission ID available")
            return False
            
        try:
            update_data = {
                "status": "Approved",
                "adminNotes": "Excellent research work. Approved for publication."
            }
            
            response = self.admin_session.patch(
                f"{API_BASE}/submissions/{self.test_submission_id}",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"Admin update submission response: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                submission = data.get('submission', {})
                print(f"✅ Submission updated successfully. Status: {submission.get('status')}")
                return True
            else:
                print(f"❌ Admin update submission failed: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Admin update submission error: {str(e)}")
            return False

    def test_unauthorized_access(self):
        """Test unauthorized access scenarios"""
        print("\n=== Testing Unauthorized Access ===")
        
        # Test accessing submissions without authentication
        try:
            response = requests.get(f"{API_BASE}/submissions")
            print(f"Unauthenticated submissions access: {response.status_code}")
            
            if response.status_code == 401:
                print("✅ Unauthorized access properly blocked")
                return True
            else:
                print(f"❌ Unauthorized access not properly blocked: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Unauthorized access test error: {str(e)}")
            return False

    def test_invalid_file_upload(self):
        """Test uploading non-PDF files"""
        print("\n=== Testing Invalid File Upload ===")
        try:
            # Create a temporary text file
            with tempfile.NamedTemporaryFile(suffix='.txt', delete=False) as temp_file:
                temp_file.write(b'This is not a PDF file')
                temp_file_path = temp_file.name
            
            try:
                with open(temp_file_path, 'rb') as f:
                    files = {
                        'file': ('test_document.txt', f, 'text/plain'),
                        'fileType': (None, 'manuscript')
                    }
                    
                    response = self.faculty_session.post(
                        f"{API_BASE}/upload",
                        files=files
                    )
                
                print(f"Invalid file upload response: {response.status_code}")
                
                if response.status_code == 400:
                    print("✅ Invalid file type properly rejected")
                    return True
                else:
                    print(f"❌ Invalid file type not properly rejected: {response.status_code}")
                    return False
                    
            finally:
                os.unlink(temp_file_path)
                
        except Exception as e:
            print(f"❌ Invalid file upload test error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Faculty Submission Portal Backend Tests")
        print(f"Base URL: {BASE_URL}")
        
        results = {}
        
        # Test sequence
        test_methods = [
            ('seed_users', self.test_seed_users),
            ('faculty_authentication', self.test_faculty_authentication),
            ('admin_authentication', self.test_admin_authentication),
            ('create_submission', self.test_create_submission),
            ('get_faculty_submissions', self.test_get_faculty_submissions),
            ('get_single_submission', self.test_get_single_submission),
            ('file_upload', self.test_file_upload),
            ('admin_get_all_submissions', self.test_admin_get_all_submissions),
            ('admin_update_submission', self.test_admin_update_submission),
            ('unauthorized_access', self.test_unauthorized_access),
            ('invalid_file_upload', self.test_invalid_file_upload),
        ]
        
        for test_name, test_method in test_methods:
            try:
                results[test_name] = test_method()
            except Exception as e:
                print(f"❌ Test {test_name} crashed: {str(e)}")
                results[test_name] = False
        
        # Summary
        print("\n" + "="*60)
        print("📊 TEST RESULTS SUMMARY")
        print("="*60)
        
        passed = sum(1 for result in results.values() if result)
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{test_name:<30} {status}")
        
        print(f"\nOverall: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All backend tests passed!")
        else:
            print("⚠️  Some backend tests failed - check logs above")
        
        return results

if __name__ == "__main__":
    tester = FacultyPortalTester()
    results = tester.run_all_tests()