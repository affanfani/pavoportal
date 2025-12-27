import { defineStore } from "pinia";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import axios from "axios";
import { APPLICATIONS_PAGE_SIZE } from "@/constants/app";

export const useApplicationStore = defineStore("application", {
  state: () => ({
    isLoadingApplication: false,
    isLoadingFilterStatus: false,
    allApplicationsData: null,
    allApplicationsSearch: null,
    allApplicationsStats: null,
    allFinanceCompaniesStats: null,
    applicationDetailsData: null,
    activeApplications: null,
    performanceStats: null,
    applicationFiles: null,
    isFilesLoading: null,
    // new states for notes
    applicationNotes: null, 
    isNotesLoading: false,
    applicationDisbursements: null,
    isDisbursementsLoading:false,
    isPoliciesLoading: false,
    lastUsedFilters: {},


    applicationSchema: {
      agencyUid: "",
      type: "Commercial",
      insured: {},
      policies: [],
    },

    endorsementSchema: {
      agencyUid: "",
      isCancellation: false,
      policies: [],
    },

    extractPdfsInfoResponses: [],

    extractPdfsInfoResponsesQuotes: [],
  }),

  actions: {
    ////////////////////////////////////////
    // Get All Applications
    ////////////////////////////////////////

    
    async getApplications(offset = 0) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;

      // Call endpoint to get all applications
      await axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications", {
          params: {
            agency_uid: authAgencyUid,
            offset: offset,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            // if offset is 0, then replace the data
            if (offset > 0) {
              this.allApplicationsData = this.allApplicationsData.concat(
                res.data.applications
              );
            } else {
              this.allApplicationsData = res.data.applications;
            }
            this.performanceStats = res.data.performanceStats;
            this.allApplicationsStats = res.data.applicationsStatusStats;
            this.allFinanceCompaniesStats = res.data.financeCompaniesStats;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    ////////////////////////////////////////
    // Get Filtered Applications
    ////////////////////////////////////////
    async getFilteredApplications(
      offset = 0,
      filters = {},
      limit = 10000,
      count = false
    ) {
      // get Auth Variables
      this.isLoadingFilterStatus = true;
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;

      // Call endpoint to get all applications
      await axios
        .get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications", {
          params: {
            agency_uid: authAgencyUid,
            offset: offset,
            search: filters.search ? filters.search : "",
            status: filters.status ? filters.status : "",
            provider: filters.provider ? filters.provider : "",
            limit: limit,
            count: count,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        })
        .then((res) => {
          if (res.status === 200) {
            this.allApplicationsSearch = res.data.applications;
            this.isLoadingFilterStatus = false;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    ////////////////////////////////////////
    // Get Applications Stats
    ////////////////////////////////////////
    async getApplicationsStats() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all applications
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/stats/",
          {
            params: {
              agency_uid: authAgencyUUID,
            },
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.allApplicationsStats = res.data;
                  }
      })
      .catch((e) => {
        this.checkSessionAndErrors(e);
      });
      return;
    },

    ////////////////////////////////////////
    // Get Finance Companies Stats
    ////////////////////////////////////////
    async getFinanceCompanyStats() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUUID = authStore.getAuthUser.agencyUID;

      // Call endpoint to get all applications
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/finance-stats/",
          {
            params: {
              agency_uid: authAgencyUUID,
            },
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.allFinanceCompaniesStats = res.data;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Creates Application
    async createApplication() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSchema.agencyUid = authStore.getAuthUser.agencyUid;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications",
          this.applicationSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
            if (res.status === 200) {
            this.applicationDetailsData = res.data;
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Application Created",
              "Your application has been created successfully!"
            );
            // Reset applicationSchema to its original state
            this.resetApplicationSchema();
            this.resetProcessedExtractedInfo();
            this.resetProcessPDFExtracteddataQuotes();
            }
          })
          .catch((e) => {
          this.checkSessionAndErrors(e);
          if (e.response && e.response.status === 400 && e.response.data.detail) {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          e.response.data.detail || "An error occurred. Please try again."
        );
      } else {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          "An unexpected error occurred. Please try again."
        );
      }
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

    // GET Application
    async getApplication(applicationUid) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUid,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Update Application
    async updateApplication() {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSchema.agencyUid = authStore.getAuthUser.agencyUid;

      // Start the loader
      this.isLoadingApplication = true;

      await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            this.applicationSchema.uid,
          this.applicationSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDetailsData = res.data;
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Application Updated",
              "Your application has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);

          if (e.response && e.response.status === 400 && e.response.data.detail) {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          e.response.data.detail || "An error occurred. Please try again."
        );
      } else {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          "An unexpected error occurred. Please try again."
        );
      }
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

    // Update Application
    async updateApplicationInsuredInfo(data) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.applicationSchema.agencyUid = authStore.getAuthUser.agencyUid;

      // Start the loader
      this.isLoadingApplication = true;

      const insuredInfo = {
        name: data.insured.name,
        dba: data.insured.dba || null,
        addresses: {
          business: {
            address_uid: data.insured.address.address1 || null,
            address1: data.insured.address.address1,
            address2: data.insured.address.address2 || null,
            city: data.insured.address.city,
            state: data.insured.address.state,
            zip: data.insured.address.zip,
          }
        },
        contact: {
          name: data.insured.contact.name,
          email: data.insured.contact.email,
          phone: data.insured.contact.phone,
      }
        
      };

      await axios
        .patch(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/details/" +
            this.applicationDetailsData.insuredUid,
            insuredInfo,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            console.log(res.data)
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Insured Info updated",
              "The insured info has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

    // Send Quotes to Insured
    async sendQuotes(applicationUid, email) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to send quotes
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUid +
            "/quotes/send",
          {
            email: email,
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Quotes Sent",
              "The quotes for this application have been sent to the Insured!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Accept Quote
    async acceptQuote(applicationUid, quoteUid, applicationStatus, pfaSigned = false, dpCollectedByAgent=false, callUpdate=false) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to accept the quote
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/applications/" +
            applicationUid +
            "/quote/" +
            quoteUid +
            "/accept",
            {
              applicationStatus: applicationStatus,
              pfaSigned: pfaSigned,
              dp_collected:dpCollectedByAgent
            },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Quote Accepted",
              "Please choose the one of the following options to send the finance agreement to your insured."
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      return;
    },

    // Update status of appliciation
    async updateStatus(applicationUid, applicationStatus, ) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Call endpoint to accept the quote
      try{
        const response = await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL +
            "/api/v1/signatures/updatestatus/" ,
            {
              applicationUid: applicationUid,
              applicationStatus: applicationStatus,
            },
            // {
            //   headers: {
            //     Authorization: "Bearer " + authToken,
            //   },
            // }
        )
        return response;
      } catch(e) {
        this.checkSessionAndErrors(e);
      }
    },

    // create endorsement
    async createEndorsement(formData, appUid) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.endorsementSchema.agencyUid = authStore.getAuthUser.agencyUid;
      this.endorsementSchema.uid = appUid;
      this.endorsementSchema.policies = formData;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and create new application
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid + "/endorsement",
          this.endorsementSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Endorsement Created",
              "Your endorsement(s) has been created successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

     // update endorsement
    async updateEndorsement(formData, appUid, endorsementUid) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      this.endorsementSchema.agencyUid = authStore.getAuthUser.agencyUid;
      this.endorsementSchema.uid = appUid;
      this.endorsementSchema.policies = formData;

      // Start the loader
      this.isLoadingApplication = true;

      // Call endpoint applications and update endorsement
      await axios
        .put(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid + "/endorsement/" + endorsementUid,
          this.endorsementSchema,
          {
            headers: {
              Authorization: "Bearer " + authToken,
          },
        }
      )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Endorsement Updated",
              "Your endorsement(s) has been Edited successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isLoadingApplication = false;
      return;
    },

    async getFiles(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      
      this.isFilesLoading = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid + "/files",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationFiles = res.data;
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isFilesLoading = false;
      return;
    },

    async saveFile(appUid, fileType, file) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Start the loader
      this.isFilesLoading = true;
      const formData = new FormData();
      formData.append("application_uid", appUid)
      formData.append("file_type", fileType);
      formData.append("file", file); 

      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/files",
          formData,
          {
            headers: {
              Authorization: "Bearer " + authToken,
              "Content-Type": "multipart/form-data",
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "File Submitted",
              "Your file has been saved successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isFilesLoading = false;
      return;
    },

    async deleteFile(fileID) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Start the loader
      this.isFilesLoading = true;
      
      await axios
        .delete(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/files/" + fileID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "File Deleted",
              "Your file has been deleted successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isFilesLoading = false;
      return;
    },

    async updateFileType(fileID, fileType) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      // Start the loader
      this.isFilesLoading = true;
      
      await axios
        .patch(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/files/" + fileID,
          {
            file_type: fileType
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "File type Changed",
              "Your file has been updated successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isFilesLoading = false;
      return;
    },

    // get notes
    async getNotes(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
    
      this.isNotesLoading = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid + "/notes",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationNotes = res.data.notes?.notes || [];
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isNotesLoading = false;
      return;
    },
    
    // post a note
    async saveNote(appUid, noteText) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;
  
      // Start the loader
      this.isNotesLoading = true;
      
      await axios
        .post(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/notes",
          {
            application_uid: appUid,
            text: noteText,
            agency_uid: authAgencyUid
          },
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Note Added",
              "Your note has been saved successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isNotesLoading = false;
      return;
    },

    //delete a note 
    async deleteNote(noteID) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
  
      // Start the loader
      this.isNotesLoading = true;
      
      await axios
        .delete(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/notes/" + noteID,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Note Deleted",
              "Your note has been deleted successfully!"
            );
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      // Stop the loader
      this.isNotesLoading = false;
      return;
    },

    async getDisbursements(appUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
    
      this.isDisbursementsLoading = true;
      await axios
        .get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid + "/disbursement",
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        )
        .then((res) => {
          if (res.status === 200) {
            this.applicationDisbursements = res.data.disbursement  || [];
          }
        })
        .catch((e) => {
          this.checkSessionAndErrors(e);
        });
      this.isDisbursementsLoading = false;
      return;
    },

    // post a note
    async savePolicyPdfs(file) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken //"test-api-key-123456789"; // o authStore.getAuthToken
      this.isNotesLoading = true;


      try {
        const formData = new FormData();
        formData.append("file", file, file.name);

        // 2) URL exacta (con/sin slash según tu ruta)
        const base = (import.meta.env.VITE_PAVO_IDP_SERVICE || "").replace(/\/$/, "");
        const url = `${base}/api/v1/upload`; 
        const res = await axios.post(url, formData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            Accept: "application/json",
          },
          transformRequest: [
            (data, headers) => {
              // Quita cualquier default global de tu app
              delete headers.common?.["Content-Type"];
              delete headers.post?.["Content-Type"];
              delete headers["Content-Type"];
              return data; // <- deja pasar el FormData tal cual
            },
          ],
        });

        if (res.status === 200) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Documents Uploaded",
            "Your PDF files have been uploaded successfully!"
          );
        }

        return res.data;
      

      } catch (error) {
        console.error("Error uploading PDFs:", error);
        this.checkSessionAndErrors?.(error);
        throw error;
      } finally {
        this.isNotesLoading = false;
      }

    },

      // post a note
      async extractPdfsInfo(s3_key) {
        const authStore = useAuthStore();
        const authToken = authStore.getAuthToken //"test-api-key-123456789"; // o 
        this.isNotesLoading = true;

        const payload = {
          s3_key: s3_key["s3_key"], 
          force_refresh: false,  
          provider_hint: null    
        };
      
        try {

          const base = (import.meta.env.VITE_PAVO_IDP_SERVICE || "").replace(/\/$/, "");
          const url = `${base}/api/v1/trucking/extract/`; 
          const res = await axios.post(url, payload, {
            headers: {
              Authorization: `Bearer ${authToken}`,
              Accept: "application/json",
        "Content-Type": "application/json",
            },
          });
  
          if (res.status === 200) {
            const toastStore = useToastStore();
            toastStore.showToastNotification(
              "Documents Uploaded",
              "Your PDF files have been uploaded successfully!"
            );
          }
  
          return res.data;
        
  
        } catch (error) {
          console.error("Error uploading PDFs:", error);
          this.checkSessionAndErrors?.(error);
          throw error;
        } finally {
          this.isNotesLoading = false;
        }
  
      },





     // Saves agency data
     async saveAgencydData(agencyData) {
      this.applicationSchema.agencyData = agencyData;
    },

    async saveCreatedBy(UserId){
      this.applicationSchema.createdBy = UserId;
    },

    // Saves insured data
    async saveInsuredData(insuredData) {
      this.applicationSchema.insured = insuredData;
    },

    // saves policy array
    async savePolicyData(policyData) {
      this.applicationSchema.policies = policyData;
    },

    // Buids the application data
    async buildSubmitData() {
      this.applicationSchema = {
        agencyUid: this.applicationDetailsData.agencyUid,
        brokerSignatureEmail: this.applicationDetailsData.brokerSignatureEmail,
        type: "Commercial",
        insured: this.applicationDetailsData.insured,
        policies: this.applicationDetailsData.policies,
        uid: this.applicationDetailsData.uid,        
      };
    },

    // Reset the details data to null
    async resetApplicationDetailsData(policyData) {
      this.applicationDetailsData = null;
    },

    // Reset the application schema
    async resetApplicationSchema() {
      this.applicationSchema = {
        agencyUid: "",
        brokerSignatureEmail: "",
        type: "Commercial",
        insured: {},
        policies: [],
      };
    },

    // Reset the endorsement schema
    async resetEndorsementSchema() {
      this.endorsementSchema = {
        uid: "",
        isEndorsement: true,
        policies: [],
      };
    },

    async checkSessionAndErrors(e) {
      // Catch Unauthorized and sign out user
      if (e.response && e.response.status && e.response.status === 401) {
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Session Expired",
          "Your session has expired. Please sign in again."
        );
        const authStore = useAuthStore();
        authStore.signOutUser();
      }
      console.log(e);
    },

    // get policies    
    async getPolicies(appUid) {      
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      this.isPoliciesLoading = true;
      const axiosInstance = axios.create({
        timeout: 10000, 
      });

      try {        
        const res = await axios.get(
          import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications/" + appUid,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );
        if (res.status === 200) {          
          this.applicationSchema.policies = res.data.policies;
          return res.data.policies;  
        }
      } catch (e) {       
        this.checkSessionAndErrors(e);
      } finally {
        this.isPoliciesLoading = false;
      }
      return [];
    },
    
    // Get presigned URL for a file
    async getFilePresignedUrl(appUid, fileId) {
      // get Auth Variables
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/applications/${appUid}/files/${fileId}/presigned-url`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (response.status === 200) {
          return response.data.url;
        }
      } catch (e) {
        this.checkSessionAndErrors(e);
        const toastStore = useToastStore();
        toastStore.showToastNotification(
          "Error",
          "Could not generate URL for file viewing. Please try again."
        );
      }
      return null;
    },
    // Fetches application data from an API, supporting pagination, filtering and managing the local state of loaded applications
    async getApplicationsPortal(offset = 0, filters = {}, limit = APPLICATIONS_PAGE_SIZE, count = true, ensureVisibleCount = false, reset = false) { 
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
      const authAgencyUid = authStore.getAuthUser.agencyUid;

      try {
        const res = await axios.get(import.meta.env.VITE_PAVO_API_URL + "/api/v1/applications", {
          params: {
            agency_uid: authAgencyUid,
            offset,
            search: filters.search || "",
            status: filters.hasOwnProperty("status") ? filters.status : "",
            provider: filters.provider || "",
            limit,
            count,
          },
          headers: {
            Authorization: "Bearer " + authToken,
          },
        });

        if (res.status === 200) {
          const newApps = res.data.applications;
          
          if (offset === 0 || reset) {
            this.allApplicationsData = newApps;
            this.voidedCount = newApps.filter(app => app.status === 'voided').length;
          } else {
            const beforeCount = this.allApplicationsData.length;
            const existingUIDs = new Set(this.allApplicationsData.map(app => app.uid));
            const uniqueApps = newApps.filter(app => !existingUIDs.has(app.uid));

            this.allApplicationsData = [...this.allApplicationsData, ...uniqueApps];            
            this.voidedCount += newApps.filter(app => app.status === 'voided').length;
          }

          this.lastUsedFilters = filters;
          this.performanceStats = res.data.performanceStats;
          this.allApplicationsStats = res.data.applicationsStatusStats;
          this.allFinanceCompaniesStats = res.data.financeCompaniesStats;
          
          if (res.data.count !== undefined) {
            this.totalApplications = res.data.count;
          }

          if (ensureVisibleCount && !filters.includeVoided) {
            const visibleCount = this.allApplicationsData.filter(app => app.status !== 'voided');
            const totalFetched = this.allApplicationsData.length;

            if (visibleCount < APPLICATIONS_PAGE_SIZE && totalFetched < this.totalApplications && newApps.length === limit) {
              const newOffset = totalFetched;
              await this.getApplicationsPortal(newOffset, filters, limit, count, true, false);
            }
          }
        }
      } catch (e) {
        this.checkSessionAndErrors(e);
      }
    },    
    //delete a endorsement
    async deleteEndorsement(endorsementUid) {
      const authStore = useAuthStore();
      const authToken = authStore.getAuthToken;
  
      // Start the loader
      this.isNotesLoading = true;

      try {
        const res = await axios.delete(
          `${import.meta.env.VITE_PAVO_API_URL}/api/v1/applications/endorsement/${endorsementUid}`,
          {
            headers: {
              Authorization: "Bearer " + authToken,
            },
          }
        );

        if (res.status === 200) {
          const toastStore = useToastStore();
          toastStore.showToastNotification(
            "Endorsement Deleted",
            "Your endorsement has been deleted successfully!"
          );
        }

        return res.data; 

      } catch (e) {
        this.checkSessionAndErrors(e);
        throw e;
      } finally {
        // Stop the loader
        this.isNotesLoading = false;
      }
    }
  },

  getters: {
    getAllApplicationsData(state) {
      return state.allApplicationsData;
    },

    getCurrentApplicationData(state) {
      return state.applicationSchema;
    },

    getApplicationDetailsData(state) {
      return state.applicationDetailsData;
    },

    getApplicationResponseUid(state) {
      return state.applicationDetailsData.uid;
    },

    getApplicationFiles(state) {
      return state.applicationFiles;
    },

    getIsLoadingApplication(state) {
      return state.isLoadingApplication;
    },

    getIsLoadingFiles(state) {
      return state.isFilesLoading;
    },

    getIsLoadingFilterStatus(state) {
      return state.isLoadingFilterStatus;
    },

    // new 
    getApplicationNotes(state) {
      return state.applicationNotes;
    },
    
    getIsLoadingNotes(state) {
      return state.isNotesLoading;
    },

    getApplicationDisbursements(state) {
      return state.applicationDisbursements;
    },
    
    getIsLoadingDisbursements(state) {
      return state.isDisbursementsLoading;
    },

    getApplicationPolicies(state) {
      return state.applicationSchema.policies || [];
    },

    getIsLoadingPolicies(state) {
     return state.isPoliciesLoading;
    }, 

    getProccessedExtractedInfo(state) {
      return state.extractPdfsInfoResponses;
    },
    getProccessedExtractedInfoQuotes(state) {
      return state.extractPdfsInfoResponsesQuotes;
    },

  },

});
