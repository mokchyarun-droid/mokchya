import type {Metadata} from "next";
import {Page} from "@/components/page";
import {whatsappUrl} from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy & Terms and Conditions",
  description: "How Mokchya Run Club handles personal information, registration payments and participation in community runs."
};

export default function PrivacyPolicy() {
  return <Page title="PRIVACY POLICY & TERMS">
    <article className="legal-content">
      <p className="lead">Mokchya Run Club · Kathmandu, Nepal</p>
      <p>Welcome to Mokchya. This page explains how we handle information submitted through our website and the conditions that apply when you register for a community run. Please read it before submitting your registration or making a payment.</p>
      <nav aria-label="On this page" className="legal-links">
        <a href="#privacy">Privacy policy</a><a href="#terms">Terms and conditions</a><a href="#contact">Contact</a>
      </nav>
      <section id="privacy">
        <h2>Privacy policy</h2>
        <h3>Information we collect</h3>
        <p>When you register for a run, we collect your name, phone number, running experience, any injury or health concerns you choose to share, your payment screenshot and your agreement to these terms. Membership requests may also include your email, age, address, alternate phone number and volunteering preferences. If you contact us directly, we use the information you provide to respond.</p>
        <h3>How we use your information</h3>
        <p>We use this information to administer registrations and membership requests, confirm payments, communicate event arrangements, coordinate volunteers and support participant welfare. Optional health information helps the team understand concerns you have chosen to disclose. Please share only what is necessary.</p>
        <h3>Sharing and public results</h3>
        <p>Access should be limited to people who need the information for event administration. We may use service providers to operate the website and store submissions, and may disclose information where required by law. We do not intend to sell your personal information. Your name and finish time may appear on the public leaderboard only with your agreement to public display. Contact details, payment screenshots and injury notes are not intended for public display.</p>
        <h3>Storage, retention and your choices</h3>
        <p>We retain information as needed for registration, payment reconciliation, event administration and applicable legal obligations. We aim to limit access and remove information when it is no longer needed. You may contact us to request access, correction or deletion, or to ask for a published result to be removed. We will consider requests subject to applicable law and legitimate recordkeeping needs.</p>
        <h3>Young participants</h3>
        <p>Participants under 18 should involve a parent or legal guardian before registering. Contact the club to arrange any required guardian consent before payment or public display of a result.</p>
      </section>
      <section id="terms">
        <h2>Terms and conditions</h2>
        <h3>Registration and voluntary payment</h3>
        <p>By submitting the registration form and making a payment, you confirm that the information you provide is accurate and that you have read and accepted these terms. You authorize the payment voluntarily and with your informed consent. Registration is subject to payment verification and event availability. Keep your payment record for reference.</p>
        <h3>Fees and refunds</h3>
        <p>Registration fees are generally non-refundable once paid. If you choose to withdraw, do not attend or change your plans, Mokchya is not obliged to reimburse the fee except where a refund is required by applicable law. If the organizer cancels or materially changes an event, contact us for information about the arrangements and any applicable refund rights.</p>
        <h3>Use of funds</h3>
        <p>Registration funds support the running event, including organization, supplies, volunteer support and club activities for members. Where funds are available, the club may also make donations to spiritual communities and related community initiatives. Contributions are managed according to event needs and applicable obligations.</p>
        <h3>Health, safety and assumption of risk</h3>
        <p>Running involves risks, including falls, traffic, weather exposure, illness and injury. By participating, you acknowledge these risks and agree to take responsibility for your own preparation and decisions. Assess your fitness, seek medical advice if appropriate, follow event instructions and stop if you feel unwell. Inform event staff promptly of an emergency.</p>
        <p>To the extent permitted by law, Mokchya and its organizers and volunteers are not liable for injury, loss or damage arising from the ordinary risks of participation. Nothing in these terms excludes liability or rights that cannot legally be excluded.</p>
        <h3>Event conduct and changes</h3>
        <p>Respect other participants, volunteers, local residents and the environment. Follow route guidance and applicable rules. Weather, safety concerns or circumstances beyond our control may require changes to the route, schedule or event. We will communicate material changes through the channels reasonably available to us.</p>
        <h3>Agreement and updates</h3>
        <p>Ticking the agreement box confirms your acceptance of this policy and these terms for your registration. We may update this page as our practices evolve. Please review it again before registering for another event. Your statutory rights remain unaffected.</p>
      </section>
      <section id="contact">
        <h2>Contact Mokchya</h2>
        <p>For privacy requests, payment questions or clarification of these terms, contact the club on <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp at +977 9803526374</a>.</p>
      </section>
    </article>
  </Page>;
}
