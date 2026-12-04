<script lang="ts">
  let count = $state(0);
  const label = $derived(`Klik: ${count}`);
</script>
<button onclick={() => count++}>{label}</button>
