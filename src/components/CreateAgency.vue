<script setup>
import { useAuthStore } from '@/stores/authStore'
import { Form, Field, ErrorMessage } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod';
import * as zod from 'zod';

const authStore = useAuthStore()

// validation scheme using Zod
const validationSchema = toTypedSchema(
  zod.object({
    email: zod.string().min(6).email(),
  })
)

const onSubmit = (signupValues) => {
  signupValues.phone = phone
  usersStore.signUpUser(signupValues)
}


</script>

<template>
  <div>
    <Form @submit="onSubmit" :validation-schema="validationSchema">

      <div class="card text-bg-light mb-4">
        <div class="card-header">Agent Information</div>
        <div class="card-body">
          <div class="row">
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Agent Full Name</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Agent Email</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Agent Phone Number</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Broker Info -->
      <div class="card text-bg-light mb-3">
        <div class="card-header">Broker Information</div>
        <div class="card-body">
          <div class="row">
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Residence Broker Licence</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Resident License State</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Brokerage Name</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
          </div>

          <div class="row">
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Brokerage Street Address</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Brokerage City</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-md-6 col-lg-2">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Brokerage State</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-md-6 col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Brokerage Zip</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
          </div>


          <div class="row">
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Year in Business</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName"># of Employees</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Est. Annual Finance volume</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <input class="form-control" id="agentName" placeholder="John Doe">
                <label for="agentName">Est. Total Annual Premiums</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
          </div>
        </div>
      </div>


      <div class="form-check my-4">
        <input class="form-check-input" type="checkbox" value="" id="flexCheckDefault">
        <label class="form-check-label xs-text" for="flexCheckDefault">
          <b>OPT IN</b> - By checking this box and signing below, you understand that you OPT IN to receive electronic
          notices
          from US Premium Finance. You knowingly and voluntarily give up and waive all rights to receive written notices
          delivered by U.S. Mail and agree that receipt of said notices delivered by electronic transmission satisfies
          any legal notice requirements. Consent to receive electronic notices may be withdrawn in writing at any time.
        </label>
      </div>

      <div class="form-check my-4">
        <input class="form-check-input" type="checkbox" value="" id="flexCheckDefault">
        <label class="form-check-label xs-text" for="flexCheckDefault">
          <b>OPT OUT</b> - By checking this box and signing below, you understand that you OPT OUT of receiving
          electronic
          notices. You will only receive notices from US Premium Finance in written form delivered via U.S. mail.
        </label>
      </div>

      <div class="form-check my-4">
        <input class="form-check-input" type="checkbox" value="" id="flexCheckDefault">
        <label class="form-check-label xs-text" for="flexCheckDefault">
          I have read and agree to Pavo PavoInsure.com <a target="_blank" href="">Terms of Service</a> and <a
            target="_blank" href="">Privacy Policy</a>
        </label>
      </div>



      <!-- Submit button -->
      <button type="submit" class="btn btn-primary mt-3">Create Account</button>
    </Form>
  </div>
</template>
