import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {AiFillStar} from 'react-icons/ai'
import {MdLocationOn} from 'react-icons/md'
import {BsBriefcaseFill} from 'react-icons/bs'
import {BiLinkExternal} from 'react-icons/bi'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  loading: 'LOADING',
}

class JobItemDetails extends Component {
  state = {job: {}, similar: [], status: apiStatusConstants.loading}

  componentDidMount() {
    this.getDetails()
  }

  getDetails = async () => {
    this.setState({status: apiStatusConstants.loading})
    const {id} = this.props.match.params
    const jwt = Cookies.get('jwt_token')

    const response = await fetch(`https://apis.ccbp.in/jobs/${id}`, {
      headers: {Authorization: `Bearer ${jwt}`},
    })

    if (response.ok) {
      const data = await response.json()
      this.setState({
        job: data.job_details,
        similar: data.similar_jobs,
        status: apiStatusConstants.success,
      })
    } else {
      this.setState({status: apiStatusConstants.failure})
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderFailure = () => (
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
      <button type="button" className="retry-btn" onClick={this.getDetails}>
        Retry
      </button>
    </div>
  )

  renderJobDetails = () => {
    const {job, similar} = this.state

    return (
      <div className="job-details-page">
        {/* ─── Main Job Card ─── */}
        <div className="job-detail-card">
          {/* Header */}
          <div className="detail-card-header">
            <img
              src={job.company_logo_url}
              alt="job details company logo"
              className="detail-company-logo"
            />
            <div className="detail-title-group">
              <h1 className="detail-job-title">{job.title}</h1>
              <div className="detail-rating">
                <AiFillStar className="star-icon" />
                <p className="rating-text">{job.rating}</p>
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className="detail-meta-row">
            <div className="detail-meta-left">
              <p className="detail-meta-item">
                <MdLocationOn className="meta-icon" />
                {job.location}
              </p>
              <p className="detail-meta-item">
                <BsBriefcaseFill className="meta-icon" />
                {job.employment_type}
              </p>
            </div>
            <p className="detail-package">{job.package_per_annum}</p>
          </div>

          <hr className="section-divider" />

          {/* Description */}
          <div className="description-section">
            <div className="description-header">
              <h2 className="section-heading">Description</h2>
              <a
                href={job.company_website_url}
                target="_blank"
                rel="noreferrer"
                className="visit-link"
              >
                Visit <BiLinkExternal />
              </a>
            </div>
            <p className="detail-description">{job.job_description}</p>
          </div>

          {/* Skills */}
          <h2 className="section-heading skills-heading">Skills</h2>
          <ul className="skills-list">
            {job.skills &&
              job.skills.map(skill => (
                <li key={skill.name} className="skill-item">
                  <img
                    src={skill.image_url}
                    alt={skill.name}
                    className="skill-img"
                  />
                  <p className="skill-name">{skill.name}</p>
                </li>
              ))}
          </ul>

          {/* Life at Company */}
          <h2 className="section-heading life-heading">Life at Company</h2>
          {job.life_at_company && (
            <div className="life-at-company">
              <p className="life-description">
                {job.life_at_company.description}
              </p>
              <img
                src={job.life_at_company.image_url}
                alt="life at company"
                className="life-img"
              />
            </div>
          )}
        </div>

        {/* ─── Similar Jobs ─── */}
        <h2 className="similar-section-heading">Similar Jobs</h2>
        <ul className="similar-jobs-list">
          {similar.map(each => (
            <li key={each.id} className="similar-job-card">
              <div className="similar-card-header">
                <img
                  src={each.company_logo_url}
                  alt="similar job company logo"
                  className="similar-company-logo"
                />
                <div className="similar-title-group">
                  <h3 className="similar-job-title">{each.title}</h3>
                  <div className="similar-rating">
                    <AiFillStar className="star-icon" />
                    <p className="rating-text">{each.rating}</p>
                  </div>
                </div>
              </div>

              <h4 className="similar-desc-heading">Description</h4>
              <p className="similar-description">{each.job_description}</p>

              <div className="similar-meta">
                <p className="detail-meta-item">
                  <MdLocationOn className="meta-icon" />
                  {each.location}
                </p>
                <p className="detail-meta-item">
                  <BsBriefcaseFill className="meta-icon" />
                  {each.employment_type}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  render() {
    const {status} = this.state

    return (
      <>
        <Header />
        <div className="job-details-container">
          {status === apiStatusConstants.loading && this.renderLoader()}
          {status === apiStatusConstants.failure && this.renderFailure()}
          {status === apiStatusConstants.success && this.renderJobDetails()}
        </div>
      </>
    )
  }
}

export default JobItemDetails