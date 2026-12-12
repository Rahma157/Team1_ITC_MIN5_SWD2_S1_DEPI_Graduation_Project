import { useAuth } from "../../context/AuthContext.jsx";

import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState, useRef, useEffect } from 'react'
import DataState from "../../components/DataState.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { toDateInput } from "../../utils/format.js";


import "../../styles/patient/Profile.css";

function Profile() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const { user, login } = useAuth();
  const { run, busy, error, setError } = useAction()

  const fileInputRef = useRef(null)
  const [isEditing, setIsEditing] = useState(false)

  const emptyPatient = {
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    birthDate: "",
    gender: 'male',
    image: localStorage.getItem('shifa_avatar_' + user?.id) || "",
  }
  const [patient, setPatient] = useState(emptyPatient)
  const [editedPatient, setEditedPatient] = useState(emptyPatient)

  // real data from the API (GET /me/profile)
  const { data, loading, error: loadError, reload } = useApi(() => api.get('/me/profile'), [])
  const serverPatient = data?.data.patient
  useEffect(() => {
    if (!serverPatient) return
    const loaded = {
      name: serverPatient.name || "",
      email: serverPatient.email || "",
      phone: serverPatient.phone || "",
      birthDate: toDateInput(serverPatient.dateOfBirth),
      gender: serverPatient.gender || 'male',
      image: localStorage.getItem('shifa_avatar_' + user?.id) || "",
    }
    setPatient(loaded)
    setEditedPatient(loaded)
  }, [serverPatient, user?.id])

  const handleChange = (e) => {
    setEditedPatient({ ...editedPatient, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError(isArabic ? 'من فضلك اختر صورة صحيحة' : 'Please choose a valid image')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError(isArabic ? 'حجم الصورة يجب ألا يتجاوز 2 ميجابايت' : 'Image must be smaller than 2 MB')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => setEditedPatient((previous) => ({ ...previous, image: reader.result }))
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSave = async () => {
    const body = { name: editedPatient.name, phone: editedPatient.phone || undefined, gender: editedPatient.gender }
    if (editedPatient.birthDate) body.dateOfBirth = editedPatient.birthDate
    const saved = await run(() => api.patch('/me/profile', body))
    if (!saved) return
    // the avatar is a browser-only convenience (the API has no image field)
    try { localStorage.setItem('shifa_avatar_' + user?.id, editedPatient.image) } catch { /* too large: ignore */ }
    const token = localStorage.getItem("token")
    if (token) login({ ...user, name: saved.data.patient.name }, token)
    setPatient(editedPatient)
    setIsEditing(false)
    reload()
  }

  const handleCancel = () => {
    setEditedPatient(patient)
    setError('')
    setIsEditing(false)
  }

  const fields = [
    {
      name: 'name',
      label: isArabic ? 'الاسم بالكامل' : 'Full Name',
      icon: 'bi-person',
      type: 'text',
    },
    {
      name: 'email',
      label: isArabic ? 'البريد الإلكتروني' : 'Email Address',
      icon: 'bi-envelope',
      type: 'email',
    },
    {
      name: 'phone',
      label: isArabic ? 'رقم الهاتف' : 'Phone Number',
      icon: 'bi-telephone',
      type: 'tel',
    },
    {
      name: 'birthDate',
      label: isArabic ? 'تاريخ الميلاد' : 'Date of Birth',
      icon: 'bi-calendar3',
      type: 'date',
    },
  ]

  return (
    <div className="profile-page" dir={dir} data-bs-theme={theme}>

      <div className="profile-heading">
        <div>
          <h2>{isArabic ? 'الملف الشخصي' : 'My Profile'}</h2>
          <p>
            {isArabic
              ? 'اعرض وعدّل بياناتك الشخصية'
              : 'View and manage your personal information'}
          </p>
        </div>
      </div>

      <div className="profile-card glass-card">

        <div className="profile-top">

          <div className="profile-avatar-wrapper">
            <div className="profile-avatar">
              {editedPatient.image ? (
                <img
                  src={editedPatient.image}
                  alt="Patient"
                  className="profile-avatar-image"
                />
              ) : (
                <i className="bi bi-person" aria-hidden="true" />
              )}
            </div>

            {isEditing && (
              <>
                <button
                  type="button"
                  className="profile-camera-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title={isArabic ? 'تغيير الصورة' : 'Change Photo'}
                >
                  <i className="bi bi-camera" aria-hidden="true" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                />
              </>
            )}
          </div>

          <div className="profile-user-info">
            <h3>{editedPatient.name}</h3>
            <p>{editedPatient.email}</p>
            <span>
              {isArabic ? 'مريض' : 'Patient'}
            </span>
          </div>

        </div>

        <div className="profile-divider"></div>

        <div className="profile-section-heading">
          <h3>
            {isArabic ? 'المعلومات الشخصية' : 'Personal Information'}
          </h3>

          {!isEditing && (
            <button
              className="profile-edit-btn"
              onClick={() => {
                setEditedPatient(patient)
                setIsEditing(true)
              }}
            >
              <i className="bi bi-pencil" aria-hidden="true" />
              {isArabic ? 'تعديل البيانات' : 'Edit Profile'}
            </button>
          )}
        </div>

        <DataState loading={loading} error={loadError} onRetry={reload}>
        <div className="profile-fields">
          {fields.map((field) => (
            <div className="profile-field" key={field.name}>
              <label>{field.label}</label>

              <div className="profile-input-wrapper">
                <i className={"bi " + (field.icon)} aria-hidden="true" />

                <input
                  type={field.type}
                  name={field.name}
                  value={editedPatient[field.name]}
                  onChange={handleChange}
                  readOnly={!isEditing || field.name === 'email'}
                />
              </div>
            </div>
          ))}

          <div className="profile-field">
            <label>{isArabic ? 'النوع' : 'Gender'}</label>

            <div className="profile-input-wrapper">
              <i className="bi bi-gender-ambiguous" aria-hidden="true" />

              <select
                name="gender"
                value={editedPatient.gender}
                onChange={handleChange}
                disabled={!isEditing}
              >
                <option value="male">
                  {isArabic ? 'ذكر' : 'Male'}
                </option>
                <option value="female">
                  {isArabic ? 'أنثى' : 'Female'}
                </option>
              </select>
            </div>
          </div>
        </div>

        </DataState>

        {error && <p className="text-danger mb-2" role="alert">{error}</p>}

        {isEditing && (
          <div className="profile-actions">
            <button
              className="profile-save-btn"
              onClick={handleSave}
              disabled={busy}
            >
              <i className="bi bi-floppy" aria-hidden="true" />
              {isArabic ? 'حفظ التغييرات' : 'Save Changes'}
            </button>

            <button
              className="profile-cancel-btn"
              onClick={handleCancel}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
              {isArabic ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default Profile
