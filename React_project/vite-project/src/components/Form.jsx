function Form(props) {
  return (
    <form>
      <label htmlFor="name">Name : {props.name}</label>
      <input type="text" id="name" name="name" />
      <button type="submit">Submit</button>
    </form>
  );
}
export default Form;