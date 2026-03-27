import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {Link} from 'react-router-dom'
import {BsSearch} from 'react-icons/bs'
import {AiFillStar} from 'react-icons/ai'
import {MdLocationOn} from 'react-icons/md'
import {BsBriefcaseFill} from 'react-icons/bs'
import Header from '../Header'
import {employmentTypesList, salaryRangesList} from '../../constants'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  loading: 'LOADING',
}

class Jobs extends Component {
  state = {
    profileStatus: apiStatusConstants.loading,
    jobsStatus: apiStatusConstants.loading,
    profile: {},
    jobs: [],
    search: '',
    employmentTypes: [],
    salary: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileStatus: apiStatusConstants.loading})
    const jwt = Cookies.get('jwt_token')
    const response = await fetch('https://apis.ccbp.in/profile', {
      headers: {Authorization: `Bearer ${jwt}`},
    })
    if (response.ok) {
      const data = await response.json()
      this.setState({
        profile: data.profile_details,
        profileStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({profileStatus: apiStatusConstants.failure})
    }
  }

  getJobs = async () => {
    this.setState({jobsStatus: apiStatusConstants.loading})
    const {search, employmentTypes, salary} = this.state
    const jwt = Cookies.get('jwt_token')
    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypes.join(
      ',',
    )}&minimum_package=${salary}&search=${search}`

    const response = await fetch(url, {
      headers: {Authorization: `Bearer ${jwt}`},
    })
    if (response.ok) {
      const data = await response.json()
      this.setState({jobs: data.jobs, jobsStatus: apiStatusConstants.success})
    } else {
      this.setState({jobsStatus: apiStatusConstants.failure})
    }
  }

  onChangeEmploymentType = event => {
    const {value, checked} = event.target
    this.setState(
      prev => ({
        employmentTypes: checked
          ? [...prev.employmentTypes, value]
          : prev.employmentTypes.filter(t => t !== value),
      }),
      this.getJobs,
    )
  }

  onChangeSalary = event => {
    this.setState({salary: event.target.value}, this.getJobs)
  }

  onChangeSearch = event => {
    this.setState({search: event.target.value})
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onSearchKeyDown = event => {
    if (event.key === 'Enter') this.getJobs()
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderProfile = () => {
    const {profileStatus, profile} = this.state

    switch (profileStatus) {
      case apiStatusConstants.loading:
        return this.renderLoader()

      case apiStatusConstants.failure:
        return (
          <div className="profile-failure-container">
            <button
              type="button"
              className="retry-btn"
              onClick={this.getProfile}
            >
              Retry
            </button>
          </div>
        )

      case apiStatusConstants.success:
        return (
          <div className="profile-card">
            <img
              src={profile.profile_image_url}
              alt="profile"
              className="profile-img"
            />
            <h2 className="profile-name">{profile.name}</h2>
            <p className="profile-bio">{profile.short_bio}</p>
          </div>
        )

      default:
        return null
    }
  }

  renderJobCard = job => (
    <li key={job.id} className="job-card">
      <Link to={`/jobs/${job.id}`} className="job-link">
        <div className="job-card-header">
          <img
            src={job.company_logo_url}
            alt="company logo"
            className="company-logo"
          />
          <div className="job-title-group">
            <h2 className="job-title">{job.title}</h2>
            <div className="job-rating">
              <AiFillStar className="star-icon" />
              <p className="rating-text">{job.rating}</p>
            </div>
          </div>
        </div>

        <div className="job-meta-row">
          <div className="job-meta-left">
            <p className="job-meta-item">
              <MdLocationOn className="meta-icon" />
              {job.location}
            </p>
            <p className="job-meta-item">
              <BsBriefcaseFill className="meta-icon" />
              {job.employment_type}
            </p>
          </div>
          <p className="job-package">{job.package_per_annum}</p>
        </div>

        <hr className="card-divider" />

        <h3 className="description-heading">Description</h3>
        <p className="job-description">{job.job_description}</p>
      </Link>
    </li>
  )

  renderJobs = () => {
    const {jobsStatus, jobs} = this.state

    switch (jobsStatus) {
      case apiStatusConstants.loading:
        return this.renderLoader()

      case apiStatusConstants.failure:
        return (
          <div className="failure-view">
            <img
              src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
              alt="failure view"
              className="failure-img"
            />
            <h1 className="failure-heading">Oops! Something Went Wrong</h1>
            <p className="failure-desc">
              We cannot seem to find the page you are looking for
            </p>
            <button
              type="button"
              className="retry-btn"
              onClick={this.getJobs}
            >
              Retry
            </button>
          </div>
        )

      case apiStatusConstants.success:
        if (jobs.length === 0) {
          return (
            <div className="no-jobs-view">
              <img
                src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
                alt="no jobs"
                className="no-jobs-img"
              />
              <h1 className="no-jobs-heading">No Jobs Found</h1>
              <p className="no-jobs-desc">
                We could not find any jobs. Try other filters.
              </p>
            </div>
          )
        }
        return <ul className="jobs-list">{jobs.map(this.renderJobCard)}</ul>

      default:
        return null
    }
  }

  render() {
    const {search, employmentTypes, salary} = this.state

    return (
      <>
        <Header />
        <div className="jobs-page">
          {/* ─── Sidebar ─── */}
          <aside className="sidebar">
            {this.renderProfile()}

            <hr className="sidebar-divider" />

            <div className="filter-section">
              <h2 className="filter-heading">Type of Employment</h2>
              <ul className="filter-list">
                {employmentTypesList.map(({employmentTypeId, label}) => (
                  <li key={employmentTypeId} className="filter-item">
                    <input
                      type="checkbox"
                      id={employmentTypeId}
                      className="filter-checkbox"
                      value={employmentTypeId}
                      checked={employmentTypes.includes(employmentTypeId)}
                      onChange={this.onChangeEmploymentType}
                    />
                    <label htmlFor={employmentTypeId} className="filter-label">
                      {label}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <hr className="sidebar-divider" />

            <div className="filter-section">
              <h2 className="filter-heading">Salary Range</h2>
              <ul className="filter-list">
                {salaryRangesList.map(({salaryRangeId, label}) => (
                  <li key={salaryRangeId} className="filter-item">
                    <input
                      type="radio"
                      id={salaryRangeId}
                      name="salary"
                      className="filter-radio"
                      value={salaryRangeId}
                      checked={salary === salaryRangeId}
                      onChange={this.onChangeSalary}
                    />
                    <label htmlFor={salaryRangeId} className="filter-label">
                      {label}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* ─── Main ─── */}
          <main className="jobs-main">
            <div className="search-bar">
              <input
                type="search"
                placeholder="Search"
                value={search}
                className="search-input"
                data-testid="search-input"
                onChange={this.onChangeSearch}
                onKeyDown={this.onSearchKeyDown}
              />
              <button
                type="button"
                className="search-btn"
                data-testid="searchButton"
                onClick={this.onClickSearch}
              >
                <BsSearch className="search-icon" />
              </button>
            </div>

            {this.renderJobs()}
          </main>
        </div>
      </>
    )
  }
}

export default Jobs
