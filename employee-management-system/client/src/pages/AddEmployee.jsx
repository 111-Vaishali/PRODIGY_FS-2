import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const AddEmployee = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [salary, setSalary] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  
  // File upload states
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return setError('Please upload an image file (PNG, JPG, JPEG, WEBP, etc.)');
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return setError('File size exceeds the 5MB limit');
      }
      setError('');
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Pre-validations
    if (!name || !email || !phone || !department || !salary || !joiningDate) {
      return setError('Please fill in all required fields');
    }

    if (parseFloat(salary) <= 0) {
      return setError('Salary must be a positive number');
    }

    try {
      setLoading(true);
      
      // Construct FormData for multipart transmission
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('department', department);
      formData.append('salary', salary);
      formData.append('joiningDate', joiningDate);
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      await API.post('/employees', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Employee record added successfully!');
      setTimeout(() => {
        navigate('/employees');
      }, 1500);

    } catch (err) {
      console.error('Error creating employee:', err);
      // Handle express-validator fields or standard error messages
      if (err.response?.data?.errors) {
        const errorList = err.response.data.errors.map(e => e.msg).join(', ');
        setError(`Validation errors: ${errorList}`);
      } else {
        setError(err.response?.data?.message || 'Failed to create employee record');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container animate-fade-in">
      <div className="glass-card section-card" style={{ padding: '2.5rem' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>Add New Employee</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Fill in the details below to register a new employee record.
        </p>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {/* Interactive Custom Image Uploader */}
            <div className="image-upload-section" onClick={triggerFileInput}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="file-input-hidden"
              />
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="image-upload-preview" />
              ) : (
                <div className="image-upload-placeholder">
                  <span style={{ fontSize: '2rem' }}>📷</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Upload Image</span>
                </div>
              )}
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click to browse profile image (JPEG, PNG, WEBP, max 5MB)
              </p>
            </div>

            {/* Fields */}
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                placeholder="jane.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="text"
                id="phone"
                placeholder="+1 (555) 019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="department">Department *</label>
              <input
                type="text"
                id="department"
                placeholder="Engineering / Sales / HR"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="salary">Annual Salary (USD) *</label>
              <input
                type="number"
                id="salary"
                placeholder="75000"
                min="0"
                step="any"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="joiningDate">Joining Date *</label>
              <input
                type="date"
                id="joiningDate"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/employees')}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Adding Employee...' : 'Register Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployee;
