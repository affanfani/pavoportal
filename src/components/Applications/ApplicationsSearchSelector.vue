<script setup>
import { ref, watch, defineEmits } from "vue";
import { ErrorMessage, useField } from "vee-validate";
const emit = defineEmits();
const props = defineProps({
  idx: {
    type: Number,
    required: true,
  },
  array: {
    type: Array,
    required: true,
    default: () => [],
  },
  name: {
    type: String,
    required: true,
    default: "",
  },
  label: {
    type: String,
    required: true,
    default: "",
  },
  filterKey: {
    type: String,
    required: true,
  },
  displayKey: {
    type: String,
    required: true,
  },
  emitKey: {
    type: String,
    required: true,
  },
  placeholder: {
    type: String,
    default: "Type to search...",
  },
  onChange: {
    type: Function,
    default: () => { },
  },
  value: {
    type: String,
    default: "",
  },
});
const searchText = ref("");
const filteredOptions = ref(props.array);
const showDropdown = ref(false);
let isProgrammaticChange = false;
const { setValue } = useField(props.name);
const selectOption = (option) => {
  searchText.value = option[props.displayKey];
  showDropdown.value = false;
  setValue(option[props.emitKey]);
  //props.onChange(option[props.emitKey]);
  props.onChange(option);
};
const filterOptions = () => {
  filteredOptions.value = props.array.filter((option) =>
    option[props.filterKey]
      .toLowerCase()
      .includes(searchText.value.toLowerCase())
  );
  showDropdown.value = filteredOptions.value.length > 0;
};
const handleInputChange = (event) => {
  searchText.value = event.target.value;
  const matchingOption = props.array.find(
    (option) =>
      option[props.displayKey].toLowerCase() === searchText.value.toLowerCase()
  );
  if (matchingOption) {
    setValue(matchingOption[props.emitKey]);
  }
  filterOptions();
};
const handleFocus = () => {
  showDropdown.value = true;
  filterOptions();
};
const hideDropdown = () => {
  setTimeout(() => {
    showDropdown.value = false;
  }, 200);
  const matchingOption = props.array.find(
    (option) =>
      option[props.displayKey].toLowerCase() === searchText.value.toLowerCase()
  );
  if (!matchingOption) {
    setValue("");
  }
};
/*watch(
  [() => props.value, () => props.array],
  ([newValue, newArray]) => {
    console.log("🧪 props.value:", newValue);
    console.log("🧪 props.array:", newArray);
    if (!isProgrammaticChange && newArray.length > 0) {
      const matchingOption = newArray.find(
        (option) => option[props.emitKey] === newValue
      );
      searchText.value = matchingOption ? matchingOption[props.displayKey] : "";
      isProgrammaticChange = true;
    }
  },
  { immediate: true }
);*/
watch(
  [() => props.value, () => props.array],
  ([newValue, newArray]) => {    
    if (newValue && Array.isArray(newArray) && newArray.length > 0) {
      const match = newArray.find(item => item[props.emitKey] === newValue);
      if (match) {
        searchText.value = match[props.displayKey];
        console.log('Found match:', match);
        isProgrammaticChange = true;
      } else {
        searchText.value = '';
        console.log('No match found');
      }
    }
  },
  { immediate: true }
);

</script>

<template>
  <div class="form-floating mb-3">
    <input :id="`input_${idx}`" class="form-control" as="input" type="text" :value="searchText" autocomplete="off"
      :placeholder="placeholder" @focus="handleFocus" @blur="hideDropdown" @input="handleInputChange" />
    <ul v-show="showDropdown" v-if="filteredOptions.length" class="dropdown-menu">
      <li v-for="(option, key) in filteredOptions" :key="key" @click="selectOption(option)" class="dropdown-item">
        {{ option[props.displayKey] }}
      </li>
    </ul>

    <label :for="`input_${idx}`">{{ label }}</label>
    <ErrorMessage class="text-danger" :name="name" />
  </div>
</template>

<style scoped>
.dropdown-menu {
  display: block;
  position: absolute;
  top: 65px;
  left: 0;
  right: 0;
  z-index: 1000;
  background: #fff;
  border: 1px solid #ccc;
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 200px;
  overflow-y: auto;
  width: 100%;
}

.dropdown-item {
  padding: 0.5rem;
  cursor: pointer;
  font-size: 12px;
}

.dropdown-item:hover {
  background: #f0f0f0;
  color: black;
}

.dropdown-menu[style*="display: block"] {
  display: block;
  opacity: 1;
  transition: opacity 0.3s ease;
}
</style>
