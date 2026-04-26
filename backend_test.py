#!/usr/bin/env python3
"""
FluentRead AI Reading Tutor Backend API Test Suite
Tests all backend endpoints as specified in the review request.
"""

import requests
import json
import sys
from datetime import datetime
import time

# Backend URL from frontend environment
BASE_URL = "https://fluentread-preview.preview.emergentagent.com/api"

class FluentReadAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.auth_token = None
        self.user_id = None
        self.passage_id = None
        self.session_id = None
        
        print(f"🧪 FluentRead API Test Suite")
        print(f"📍 Backend URL: {self.base_url}")
        print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 60)

    def log_test(self, test_name, status, details=""):
        status_emoji = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
        print(f"{status_emoji} {test_name}: {status}")
        if details:
            print(f"   {details}")

    def make_request(self, method, endpoint, data=None, headers=None, params=None):
        """Make HTTP request with proper error handling"""
        url = f"{self.base_url}{endpoint}"
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=headers, params=params)
            elif method.upper() == "POST":
                response = self.session.post(url, json=data, headers=headers, params=params)
            elif method.upper() == "PUT":
                response = self.session.put(url, json=data, headers=headers)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"❌ Request failed: {str(e)}")
            return None

    def get_auth_headers(self):
        """Get authentication headers"""
        if not self.auth_token:
            return {}
        return {"Authorization": f"Bearer {self.auth_token}"}

    def test_health_check(self):
        """Test 1: Health Check - GET /api/health"""
        print("\n🔍 Testing Health Check...")
        
        response = self.make_request("GET", "/health")
        if not response:
            self.log_test("Health Check", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "status" in data and data["status"] == "healthy":
                self.log_test("Health Check", "PASS", f"Status: {data['status']}")
                return True
            else:
                self.log_test("Health Check", "FAIL", f"Unexpected response: {data}")
        else:
            self.log_test("Health Check", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_auth_register(self):
        """Test 2: Authentication Registration - POST /api/auth/register"""
        print("\n🔍 Testing User Registration...")
        
        user_data = {
            "email": "testuser@fluentread.com",
            "password": "testpass123",
            "name": "Test Student",
            "role": "student"
        }
        
        response = self.make_request("POST", "/auth/register", data=user_data)
        if not response:
            self.log_test("User Registration", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                self.auth_token = data["access_token"]
                self.user_id = data["user"]["id"]
                self.log_test("User Registration", "PASS", f"User ID: {self.user_id}")
                return True
            else:
                self.log_test("User Registration", "FAIL", f"Missing token/user in response: {data}")
        elif response.status_code == 400:
            # User might already exist, try login instead
            self.log_test("User Registration", "WARN", "User already exists, will try login")
            return self.test_auth_login()
        else:
            self.log_test("User Registration", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_auth_login(self):
        """Test 3: Authentication Login - POST /api/auth/login"""
        print("\n🔍 Testing User Login...")
        
        login_data = {
            "email": "testuser@fluentread.com",
            "password": "testpass123"
        }
        
        response = self.make_request("POST", "/auth/login", data=login_data)
        if not response:
            self.log_test("User Login", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                self.auth_token = data["access_token"]
                self.user_id = data["user"]["id"]
                self.log_test("User Login", "PASS", f"User ID: {self.user_id}")
                return True
            else:
                self.log_test("User Login", "FAIL", f"Missing token/user in response: {data}")
        else:
            self.log_test("User Login", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_auth_me(self):
        """Test 4: Get Current User - GET /api/auth/me"""
        print("\n🔍 Testing Get Current User...")
        
        if not self.auth_token:
            self.log_test("Get Current User", "FAIL", "No auth token available")
            return False
            
        response = self.make_request("GET", "/auth/me", headers=self.get_auth_headers())
        if not response:
            self.log_test("Get Current User", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "email" in data:
                self.log_test("Get Current User", "PASS", f"Name: {data.get('name')}, Role: {data.get('role')}")
                return True
            else:
                self.log_test("Get Current User", "FAIL", f"Missing user data: {data}")
        else:
            self.log_test("Get Current User", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_update_profile(self):
        """Test 5: Update User Profile - PUT /api/auth/profile"""
        print("\n🔍 Testing Update User Profile...")
        
        if not self.auth_token:
            self.log_test("Update User Profile", "FAIL", "No auth token available")
            return False
            
        profile_data = {
            "grade_level": 3,
            "age": 8,
            "reading_level": "intermediate",
            "learning_goals": ["fluency", "comprehension"]
        }
        
        response = self.make_request("PUT", "/auth/profile", data=profile_data, headers=self.get_auth_headers())
        if not response:
            self.log_test("Update User Profile", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "message" in data:
                self.log_test("Update User Profile", "PASS", f"Message: {data['message']}")
                return True
            else:
                self.log_test("Update User Profile", "FAIL", f"Unexpected response: {data}")
        else:
            self.log_test("Update User Profile", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_seed_passages(self):
        """Test 6: Seed Passages - POST /api/seed-passages"""
        print("\n🔍 Testing Seed Passages...")
        
        response = self.make_request("POST", "/seed-passages")
        if not response:
            self.log_test("Seed Passages", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "message" in data and "Seeded" in data["message"]:
                self.log_test("Seed Passages", "PASS", f"Message: {data['message']}")
                return True
            else:
                self.log_test("Seed Passages", "FAIL", f"Unexpected response: {data}")
        else:
            self.log_test("Seed Passages", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_get_passages(self):
        """Test 7: Get All Passages - GET /api/passages"""
        print("\n🔍 Testing Get All Passages...")
        
        if not self.auth_token:
            self.log_test("Get All Passages", "FAIL", "No auth token available")
            return False
            
        response = self.make_request("GET", "/passages", headers=self.get_auth_headers())
        if not response:
            self.log_test("Get All Passages", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                self.passage_id = data[0]["id"]  # Store first passage ID for later tests
                self.log_test("Get All Passages", "PASS", f"Retrieved {len(data)} passages")
                return True
            else:
                self.log_test("Get All Passages", "FAIL", f"No passages returned: {data}")
        else:
            self.log_test("Get All Passages", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_get_passages_filtered(self):
        """Test 8: Get Filtered Passages - GET /api/passages?reading_level=beginner"""
        print("\n🔍 Testing Get Filtered Passages...")
        
        if not self.auth_token:
            self.log_test("Get Filtered Passages", "FAIL", "No auth token available")
            return False
            
        params = {"reading_level": "beginner"}
        response = self.make_request("GET", "/passages", headers=self.get_auth_headers(), params=params)
        if not response:
            self.log_test("Get Filtered Passages", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                beginner_count = sum(1 for p in data if p.get("reading_level") == "beginner")
                self.log_test("Get Filtered Passages", "PASS", f"Retrieved {len(data)} passages, {beginner_count} are beginner level")
                return True
            else:
                self.log_test("Get Filtered Passages", "FAIL", f"Invalid response format: {data}")
        else:
            self.log_test("Get Filtered Passages", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_get_specific_passage(self):
        """Test 9: Get Specific Passage - GET /api/passages/{passage_id}"""
        print("\n🔍 Testing Get Specific Passage...")
        
        if not self.auth_token or not self.passage_id:
            self.log_test("Get Specific Passage", "FAIL", "No auth token or passage ID available")
            return False
            
        response = self.make_request("GET", f"/passages/{self.passage_id}", headers=self.get_auth_headers())
        if not response:
            self.log_test("Get Specific Passage", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "title" in data and "content" in data:
                self.log_test("Get Specific Passage", "PASS", f"Title: {data['title']}")
                return True
            else:
                self.log_test("Get Specific Passage", "FAIL", f"Missing passage data: {data}")
        else:
            self.log_test("Get Specific Passage", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_create_reading_session(self):
        """Test 10: Create Reading Session - POST /api/sessions"""
        print("\n🔍 Testing Create Reading Session...")
        
        if not self.auth_token or not self.passage_id:
            self.log_test("Create Reading Session", "FAIL", "No auth token or passage ID available")
            return False
            
        session_data = {
            "passage_id": self.passage_id,
            "spoken_text": "Max is a friendly dog. He has soft brown fur.",
            "reading_errors": [],
            "words_correct": 9,
            "total_words": 10,
            "duration_seconds": 30
        }
        
        response = self.make_request("POST", "/sessions", data=session_data, headers=self.get_auth_headers())
        if not response:
            self.log_test("Create Reading Session", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "wcpm" in data and "accuracy_rate" in data:
                self.session_id = data["id"]
                self.log_test("Create Reading Session", "PASS", f"Session ID: {self.session_id}, WCPM: {data['wcpm']}, Accuracy: {data['accuracy_rate']}%")
                return True
            else:
                self.log_test("Create Reading Session", "FAIL", f"Missing session data: {data}")
        else:
            self.log_test("Create Reading Session", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_get_sessions(self):
        """Test 11: Get User Sessions - GET /api/sessions"""
        print("\n🔍 Testing Get User Sessions...")
        
        if not self.auth_token:
            self.log_test("Get User Sessions", "FAIL", "No auth token available")
            return False
            
        response = self.make_request("GET", "/sessions", headers=self.get_auth_headers())
        if not response:
            self.log_test("Get User Sessions", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get User Sessions", "PASS", f"Retrieved {len(data)} sessions")
                return True
            else:
                self.log_test("Get User Sessions", "FAIL", f"Invalid response format: {data}")
        else:
            self.log_test("Get User Sessions", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_get_progress(self):
        """Test 12: Get User Progress - GET /api/progress"""
        print("\n🔍 Testing Get User Progress...")
        
        if not self.auth_token:
            self.log_test("Get User Progress", "FAIL", "No auth token available")
            return False
            
        response = self.make_request("GET", "/progress", headers=self.get_auth_headers())
        if not response:
            self.log_test("Get User Progress", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "total_sessions" in data and "badges" in data:
                self.log_test("Get User Progress", "PASS", f"Sessions: {data['total_sessions']}, Badges: {len(data['badges'])}, Level: {data.get('reading_level')}")
                return True
            else:
                self.log_test("Get User Progress", "FAIL", f"Missing progress data: {data}")
        else:
            self.log_test("Get User Progress", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_ai_vocabulary(self):
        """Test 13: AI Vocabulary Help - POST /api/ai/vocabulary"""
        print("\n🔍 Testing AI Vocabulary Help...")
        
        if not self.auth_token:
            self.log_test("AI Vocabulary Help", "FAIL", "No auth token available")
            return False
            
        vocab_data = {
            "word": "friendly",
            "context": "Max is a friendly dog"
        }
        
        response = self.make_request("POST", "/ai/vocabulary", data=vocab_data, headers=self.get_auth_headers())
        if not response:
            self.log_test("AI Vocabulary Help", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "word" in data and "definition" in data:
                self.log_test("AI Vocabulary Help", "PASS", f"Word: {data['word']}, Definition provided")
                return True
            else:
                self.log_test("AI Vocabulary Help", "FAIL", f"Missing vocabulary data: {data}")
        else:
            self.log_test("AI Vocabulary Help", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_ai_tutor(self):
        """Test 14: AI Tutor Chat - POST /api/ai/tutor"""
        print("\n🔍 Testing AI Tutor Chat...")
        
        if not self.auth_token:
            self.log_test("AI Tutor Chat", "FAIL", "No auth token available")
            return False
            
        tutor_data = {
            "message": "I just finished reading a story about a dog!"
        }
        
        response = self.make_request("POST", "/ai/tutor", data=tutor_data, headers=self.get_auth_headers())
        if not response:
            self.log_test("AI Tutor Chat", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "message" in data and "encouragement" in data:
                self.log_test("AI Tutor Chat", "PASS", f"Response received, Encouraging: {data['encouragement']}")
                return True
            else:
                self.log_test("AI Tutor Chat", "FAIL", f"Missing tutor response data: {data}")
        else:
            self.log_test("AI Tutor Chat", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def test_ai_comprehension_questions(self):
        """Test 15: AI Comprehension Questions - POST /api/ai/comprehension-questions"""
        print("\n🔍 Testing AI Comprehension Questions...")
        
        if not self.auth_token or not self.passage_id:
            self.log_test("AI Comprehension Questions", "FAIL", "No auth token or passage ID available")
            return False
            
        params = {"passage_id": self.passage_id}
        response = self.make_request("POST", "/ai/comprehension-questions", headers=self.get_auth_headers(), params=params)
        if not response:
            self.log_test("AI Comprehension Questions", "FAIL", "Request failed")
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "questions" in data and isinstance(data["questions"], list):
                self.log_test("AI Comprehension Questions", "PASS", f"Generated {len(data['questions'])} questions")
                return True
            else:
                self.log_test("AI Comprehension Questions", "FAIL", f"Missing questions data: {data}")
        else:
            self.log_test("AI Comprehension Questions", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
        return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting FluentRead Backend API Tests...\n")
        
        tests = [
            ("Health Check", self.test_health_check),
            ("User Registration", self.test_auth_register),
            ("User Login", self.test_auth_login),
            ("Get Current User", self.test_auth_me),
            ("Update User Profile", self.test_update_profile),
            ("Seed Passages", self.test_seed_passages),
            ("Get All Passages", self.test_get_passages),
            ("Get Filtered Passages", self.test_get_passages_filtered),
            ("Get Specific Passage", self.test_get_specific_passage),
            ("Create Reading Session", self.test_create_reading_session),
            ("Get User Sessions", self.test_get_sessions),
            ("Get User Progress", self.test_get_progress),
            ("AI Vocabulary Help", self.test_ai_vocabulary),
            ("AI Tutor Chat", self.test_ai_tutor),
            ("AI Comprehension Questions", self.test_ai_comprehension_questions),
        ]
        
        passed = 0
        failed = 0
        
        for test_name, test_func in tests:
            try:
                if test_func():
                    passed += 1
                else:
                    failed += 1
                time.sleep(0.5)  # Small delay between tests
            except Exception as e:
                print(f"❌ {test_name}: FAIL - Exception: {str(e)}")
                failed += 1
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Success Rate: {(passed/(passed+failed)*100):.1f}%")
        print(f"⏰ Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        if failed == 0:
            print("\n🎉 All tests passed! Backend APIs are working correctly.")
            return True
        else:
            print(f"\n⚠️  {failed} tests failed. Please check the issues above.")
            return False

if __name__ == "__main__":
    tester = FluentReadAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)